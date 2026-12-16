import json
import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

from backend.main import create_app


ORIGIN = "http://testserver"
VALID_INPUT = {
    "ph": 6.6,
    "moisture": 42,
    "n": 210,
    "p": 32,
    "k": 195,
    "temp": 25.5,
    "rain": 780,
    "soil": "Auto",
}


class BackendApiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        database_path = Path(self.temp_dir.name) / "test.sqlite3"
        self.client = TestClient(create_app(database_path))
        self.client.__enter__()

    def tearDown(self) -> None:
        self.client.close()
        self.temp_dir.cleanup()

    def post(self, url: str, json_data: dict, **kwargs):
        headers = kwargs.pop("headers", {})
        headers["Origin"] = ORIGIN
        return self.client.post(url, json=json_data, headers=headers, **kwargs)

    def register(self, email: str) -> dict:
        response = self.post(
            "/api/v1/auth/register",
            {
                "email": email,
                "password": "valid-local-passphrase-2026",
                "audience": "Farmer",
            },
        )
        self.assertEqual(response.status_code, 201)
        return response.json()

    def test_prediction_validates_bounds_and_zero_values(self) -> None:
        result = self.post("/api/v1/predictions", VALID_INPUT)
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.json()["soil_class"], "Red Soil")
        self.assertEqual(len(result.json()["top_crops"]), 5)
        self.assertFalse(result.json()["experimental_ml"]["available"])
        self.assertIn("Ambient relative humidity", result.json()["experimental_ml"]["missing_fields"])

        zero_nutrient = {**VALID_INPUT, "n": 0}
        self.assertEqual(self.post("/api/v1/predictions", zero_nutrient).status_code, 200)

        invalid = {**VALID_INPUT, "ph": 10}
        self.assertEqual(self.post("/api/v1/predictions", invalid).status_code, 422)
        self.assertEqual(self.post("/api/v1/predictions", {**VALID_INPUT, "n": True}).status_code, 422)

    def test_experimental_crop_model_returns_ranked_suggestions_for_supported_inputs(self) -> None:
        supported_input = {
            **VALID_INPUT,
            "n": 90,
            "p": 42,
            "k": 43,
            "temp": 20.87974371,
            "relative_humidity": 82.00274423,
            "ph": 6.502985292,
            "model_rainfall_mm": 202.9355362,
        }
        result = self.post("/api/v1/predictions", supported_input)

        self.assertEqual(result.status_code, 200)
        experimental = result.json()["experimental_ml"]
        self.assertTrue(experimental["available"])
        self.assertGreaterEqual(len(experimental["suggestions"]), 1)
        self.assertLessEqual(len(experimental["suggestions"]), 3)
        self.assertEqual(experimental["suggestions"][0]["crop"], "Rice")
        self.assertIn("accuracy_percent", experimental["evaluation"])
        self.assertTrue(
            all(item["tree_vote_share_percent"] > 0 for item in experimental["suggestions"])
        )

    def test_experimental_crop_model_skips_out_of_range_inputs(self) -> None:
        supported_input = {
            **VALID_INPUT,
            "relative_humidity": 82,
            "model_rainfall_mm": 202,
        }
        result = self.post("/api/v1/predictions", supported_input)

        self.assertEqual(result.status_code, 200)
        experimental = result.json()["experimental_ml"]
        self.assertFalse(experimental["available"])
        self.assertEqual(experimental["out_of_range_features"][0]["feature"], "Nitrogen")

    def test_registration_login_session_and_logout(self) -> None:
        response = self.post(
            "/api/v1/auth/register",
            {
                "email": "farmer@example.com",
                "password": "valid-local-passphrase-2026",
                "audience": "Researcher",
            },
        )
        self.assertEqual(response.status_code, 201)
        status = self.client.get("/api/v1/auth/status")
        self.assertEqual(status.status_code, 200)
        self.assertTrue(status.json()["authenticated"])
        self.assertEqual(status.json()["user"]["email"], "farmer@example.com")
        cookie = response.headers["set-cookie"].lower()
        self.assertIn("httponly", cookie)
        self.assertIn("samesite=strict", cookie)
        self.assertNotIn("secure", cookie)
        self.assertEqual(response.json()["audience"], "Researcher")
        self.assertNotIn("password", response.text.lower())
        self.assertEqual(self.client.get("/api/v1/auth/me").json()["email"], "farmer@example.com")

        self.assertEqual(
            self.post(
                "/api/v1/auth/login",
                {"email": "farmer@example.com", "password": "wrong-password"},
            ).status_code,
            401,
        )
        login = self.post(
            "/api/v1/auth/login",
            {"email": "FARMER@example.com", "password": "valid-local-passphrase-2026"},
        )
        self.assertEqual(login.status_code, 200)

        logout = self.client.post("/api/v1/auth/logout", headers={"Origin": ORIGIN})
        self.assertEqual(logout.status_code, 200)
        self.assertEqual(self.client.get("/api/v1/auth/me").status_code, 401)
        self.assertFalse(self.client.get("/api/v1/auth/status").json()["authenticated"])

    def test_registration_defaults_audience_for_simple_email_form(self) -> None:
        response = self.post(
            "/api/v1/auth/register",
            {
                "email": "simple-form@example.com",
                "password": "valid-local-passphrase-2026",
            },
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["audience"], "Farmer")

    def test_mutations_require_allowed_origin(self) -> None:
        response = self.client.post(
            "/api/v1/auth/register",
            json={"email": "farmer@example.com", "password": "valid-local-passphrase-2026"},
        )
        self.assertEqual(response.status_code, 403)

    def test_registration_is_rate_limited_per_client(self) -> None:
        for attempt in range(5):
            response = self.post(
                "/api/v1/auth/register",
                {
                    "email": f"farmer{attempt}@example.com",
                    "password": "valid-local-passphrase-2026",
                },
            )
            self.assertEqual(response.status_code, 201)
        limited = self.post(
            "/api/v1/auth/register",
            {"email": "farmer6@example.com", "password": "valid-local-passphrase-2026"},
        )
        self.assertEqual(limited.status_code, 429)
        self.assertIn("Retry-After", limited.headers)

    def test_reports_are_private_and_reject_cross_user_deletion(self) -> None:
        self.register("first@example.com")
        first_report = self.post("/api/v1/reports", {"inputs": VALID_INPUT})
        self.assertEqual(first_report.status_code, 201)
        report_id = first_report.json()["id"]
        self.assertEqual(first_report.json()["result"]["soil_class"], "Red Soil")
        self.assertEqual(len(self.client.get("/api/v1/reports").json()), 1)

        self.client.post("/api/v1/auth/logout", headers={"Origin": ORIGIN})
        self.register("second@example.com")
        self.assertEqual(self.client.get("/api/v1/reports").json(), [])
        cross_user_delete = self.client.delete(
            f"/api/v1/reports/{report_id}",
            headers={"Origin": ORIGIN},
        )
        self.assertEqual(cross_user_delete.status_code, 404)

        self.client.post("/api/v1/auth/logout", headers={"Origin": ORIGIN})
        self.assertEqual(self.client.get("/api/v1/reports").status_code, 401)

    def test_district_api_returns_seeded_data_and_rejects_unknown_names(self) -> None:
        districts = self.client.get("/api/v1/districts")
        self.assertEqual(districts.status_code, 200)
        self.assertEqual(len(districts.json()), 31)

        profile = self.client.get("/api/v1/districts/Bengaluru%20Rural")
        self.assertEqual(profile.status_code, 200)
        self.assertEqual(profile.json()["soil"], "Red Soil")
        self.assertTrue(profile.json()["crops"])
        self.assertEqual(self.client.get("/api/v1/districts/Not%20A%20District").status_code, 404)

    def test_district_report_download_returns_pdf_and_rejects_unknown_districts(self) -> None:
        response = self.client.get("/api/v1/districts/Bengaluru%20Rural/report.pdf")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["content-type"], "application/pdf")
        self.assertIn("attachment;", response.headers["content-disposition"])
        self.assertTrue(response.content.startswith(b"%PDF-"))
        self.assertEqual(
            self.client.get("/api/v1/districts/Unknown/report.pdf").status_code,
            404,
        )

    def test_frontend_is_served_with_security_headers_and_not_database_files(self) -> None:
        page = self.client.get("/")
        self.assertEqual(page.status_code, 200)
        self.assertEqual(page.headers["cache-control"], "no-cache")
        self.assertEqual(page.headers["x-frame-options"], "DENY")
        self.assertIn("script-src 'self'", page.headers["content-security-policy"])
        self.assertEqual(self.client.get("/api/v1/districts").headers["cache-control"], "no-store")
        self.assertEqual(self.client.get("/backend/data/soil_intelligence.sqlite3").status_code, 404)
        favicon = self.client.get("/favicon.ico")
        self.assertEqual(favicon.status_code, 200)
        self.assertEqual(favicon.headers["content-type"], "image/svg+xml")

    def test_all_portal_pages_are_served(self) -> None:
        for route in (
            "/home_soil_map/code.html",
            "/district_details_bengaluru_rural/code.html",
            "/soil_prediction_crop_recommendations/code.html",
            "/about_data_sources/code.html",
            "/sign_in_karnataka_soil_intelligence/code.html",
            "/farmer_profile/code.html",
        ):
            with self.subTest(route=route):
                response = self.client.get(route)
                self.assertEqual(response.status_code, 200)
                self.assertIn("<html", response.text.lower())

    def test_report_result_is_recomputed_not_accepted_from_client(self) -> None:
        self.register("server-authoritative@example.com")
        forged = self.post(
            "/api/v1/reports",
            {"inputs": VALID_INPUT, "result": {"soil_class": "forged"}},
        )
        self.assertEqual(forged.status_code, 422)
        accepted = self.post("/api/v1/reports", {"inputs": VALID_INPUT})
        self.assertEqual(accepted.status_code, 201)
        self.assertNotEqual(json.dumps(accepted.json()["result"]), json.dumps({"soil_class": "forged"}))


if __name__ == "__main__":
    unittest.main()
