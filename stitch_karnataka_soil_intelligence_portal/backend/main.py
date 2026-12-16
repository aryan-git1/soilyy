from __future__ import annotations

import base64
import hashlib
import hmac
import json
import math
import os
import re
import secrets
import sqlite3
import time
from contextlib import asynccontextmanager, closing
from enum import Enum
from io import BytesIO
from pathlib import Path
from typing import Any, AsyncIterator, Iterator
from xml.sax.saxutils import escape

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

from backend.crop_model import predict_experimental_crop

PROJECT_ROOT = Path(__file__).resolve().parents[1]
DISTRICT_DATA_PATH = Path(__file__).resolve().parent / "districts.json"
DEFAULT_DATABASE_PATH = Path(__file__).resolve().parent / "data" / "soil_intelligence.sqlite3"
SESSION_COOKIE = "ksi_session"
SESSION_LIFETIME_SECONDS = 12 * 60 * 60
AUTH_WINDOW_SECONDS = 15 * 60
SESSION_TOKEN_BYTES = 32
PASSWORD_SCRYPT_N = 2**14
PASSWORD_SCRYPT_R = 8
PASSWORD_SCRYPT_P = 1
PASSWORD_SCRYPT_MAXMEM = 64 * 1024 * 1024

CROP_RULES = [
    {"name": "Finger Millet (Ragi)", "soil": "Red Soil", "ph_min": 5.5, "ph_max": 7.5, "rain_min": 500, "rain_max": 1100, "temp_min": 20, "temp_max": 32, "season": "Kharif"},
    {"name": "Red Gram (Tur)", "soil": "Black / Red Loam", "ph_min": 6.0, "ph_max": 8.2, "rain_min": 550, "rain_max": 1000, "temp_min": 22, "temp_max": 35, "season": "Kharif"},
    {"name": "Maize", "soil": "Red / Mixed Loam", "ph_min": 5.8, "ph_max": 7.6, "rain_min": 550, "rain_max": 1200, "temp_min": 18, "temp_max": 32, "season": "Kharif / Rabi"},
    {"name": "Groundnut", "soil": "Red Sandy Loam", "ph_min": 6.0, "ph_max": 7.5, "rain_min": 500, "rain_max": 900, "temp_min": 22, "temp_max": 33, "season": "Kharif"},
    {"name": "Cotton", "soil": "Black Cotton Soil", "ph_min": 6.8, "ph_max": 8.5, "rain_min": 550, "rain_max": 950, "temp_min": 24, "temp_max": 36, "season": "Kharif"},
    {"name": "Paddy (Rice)", "soil": "Alluvial / Clay Loam", "ph_min": 5.2, "ph_max": 7.2, "rain_min": 1000, "rain_max": 3500, "temp_min": 21, "temp_max": 33, "season": "Kharif / Summer"},
    {"name": "Arecanut", "soil": "Laterite / Forest", "ph_min": 5.0, "ph_max": 6.5, "rain_min": 1800, "rain_max": 4200, "temp_min": 18, "temp_max": 30, "season": "Perennial"},
    {"name": "Coffee (Arabica)", "soil": "Mountain & Forest", "ph_min": 5.2, "ph_max": 6.4, "rain_min": 1500, "rain_max": 2800, "temp_min": 15, "temp_max": 26, "season": "Perennial"},
    {"name": "Sorghum (Jowar)", "soil": "Black Cotton Soil", "ph_min": 6.5, "ph_max": 8.4, "rain_min": 450, "rain_max": 800, "temp_min": 23, "temp_max": 35, "season": "Rabi / Kharif"},
]


class Audience(str, Enum):
    farmer = "Farmer"
    student = "Student"
    researcher = "Researcher"


class SoilType(str, Enum):
    auto = "Auto"
    red = "Red Soil"
    black = "Black Cotton Soil"
    laterite = "Laterite Soil"
    alluvial = "Alluvial Soil"
    mountain = "Mountain and Forest Soil"
    mixed = "Mixed Red and Black Soil"


class AccountInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr
    password: str = Field(min_length=12, max_length=128)
    audience: Audience = Audience.farmer


class LoginInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class PredictionInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    ph: float = Field(ge=3.5, le=9.5)
    moisture: float = Field(ge=5, le=95)
    n: float = Field(ge=0, le=600)
    p: float = Field(ge=0, le=200)
    k: float = Field(ge=0, le=600)
    temp: float = Field(ge=10, le=45)
    rain: float = Field(ge=200, le=5000)
    soil: SoilType = SoilType.auto
    relative_humidity: float | None = Field(default=None, ge=0, le=100)
    model_rainfall_mm: float | None = Field(default=None, ge=0, le=500)

    @field_validator("*", mode="before")
    @classmethod
    def reject_boolean_numbers(cls, value: Any) -> Any:
        if isinstance(value, bool):
            raise ValueError("Boolean values are not numeric soil measurements")
        return value


class ReportInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    inputs: PredictionInput


def _connection(database_path: Path) -> sqlite3.Connection:
    database_path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(
        database_path,
        timeout=5,
        isolation_level=None,
        check_same_thread=False,
    )
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.execute("PRAGMA busy_timeout = 5000")
    return connection


def _initialize_database(database_path: Path) -> None:
    with closing(_connection(database_path)) as connection:
        connection.execute("PRAGMA journal_mode = WAL")
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                password_hash TEXT NOT NULL,
                audience TEXT NOT NULL,
                created_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at INTEGER NOT NULL,
                created_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions(expires_at);
            CREATE TABLE IF NOT EXISTS reports (
                id INTEGER PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                inputs_json TEXT NOT NULL,
                result_json TEXT NOT NULL,
                created_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS reports_user_created_idx
                ON reports(user_id, created_at DESC);
            CREATE TABLE IF NOT EXISTS rate_limits (
                client_ip TEXT NOT NULL,
                action TEXT NOT NULL,
                window_id INTEGER NOT NULL,
                attempts INTEGER NOT NULL,
                PRIMARY KEY (client_ip, action, window_id)
            );
            """
        )


def _password_hash(password: str) -> str:
    salt = secrets.token_bytes(16)
    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=PASSWORD_SCRYPT_N,
        r=PASSWORD_SCRYPT_R,
        p=PASSWORD_SCRYPT_P,
        dklen=32,
        maxmem=PASSWORD_SCRYPT_MAXMEM,
    )
    return "scrypt${}${}${}${}${}".format(
        PASSWORD_SCRYPT_N,
        PASSWORD_SCRYPT_R,
        PASSWORD_SCRYPT_P,
        base64.urlsafe_b64encode(salt).decode("ascii"),
        base64.urlsafe_b64encode(derived).decode("ascii"),
    )


DUMMY_PASSWORD_HASH = _password_hash("not-a-real-user-password")


def _verify_password(password: str, stored_hash: str) -> bool:
    try:
        algorithm, n, r, p, salt_value, digest_value = stored_hash.split("$")
        if algorithm != "scrypt":
            return False
        salt = base64.urlsafe_b64decode(salt_value.encode("ascii"))
        expected = base64.urlsafe_b64decode(digest_value.encode("ascii"))
        actual = hashlib.scrypt(
            password.encode("utf-8"),
            salt=salt,
            n=int(n),
            r=int(r),
            p=int(p),
            dklen=len(expected),
            maxmem=PASSWORD_SCRYPT_MAXMEM,
        )
    except (ValueError, TypeError):
        return False
    return hmac.compare_digest(actual, expected)


def _public_user(row: sqlite3.Row) -> dict[str, Any]:
    return {"id": row["id"], "email": row["email"], "audience": row["audience"]}


def _check_origin(request: Request) -> None:
    origin = request.headers.get("origin")
    allowed_origins: set[str] = request.app.state.allowed_origins
    if origin is None or origin.rstrip("/") not in allowed_origins:
        raise HTTPException(status_code=403, detail="Request origin is not allowed")


def _check_rate_limit(
    connection: sqlite3.Connection,
    request: Request,
    action: str,
    maximum: int,
) -> None:
    client_ip = request.client.host if request.client else "unknown"
    now = int(time.time())
    window_id = now // AUTH_WINDOW_SECONDS
    connection.execute(
        """
        INSERT INTO rate_limits(client_ip, action, window_id, attempts)
        VALUES (?, ?, ?, 1)
        ON CONFLICT(client_ip, action, window_id)
        DO UPDATE SET attempts = attempts + 1
        """,
        (client_ip, action, window_id),
    )
    count = connection.execute(
        """
        SELECT attempts FROM rate_limits
        WHERE client_ip = ? AND action = ? AND window_id = ?
        """,
        (client_ip, action, window_id),
    ).fetchone()["attempts"]
    connection.execute(
        "DELETE FROM rate_limits WHERE window_id < ?",
        (window_id - 2,),
    )
    if count > maximum:
        raise HTTPException(
            status_code=429,
            detail="Too many attempts. Try again later.",
            headers={"Retry-After": str(AUTH_WINDOW_SECONDS)},
        )


def _create_session(
    connection: sqlite3.Connection,
    request: Request,
    response: Response,
    user_id: int,
) -> None:
    now = int(time.time())
    token = secrets.token_urlsafe(SESSION_TOKEN_BYTES)
    token_hash = hashlib.sha256(token.encode("ascii")).hexdigest()
    connection.execute(
        "DELETE FROM sessions WHERE user_id = ? OR expires_at <= ?",
        (user_id, now),
    )
    connection.execute(
        "INSERT INTO sessions(token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
        (token_hash, user_id, now + SESSION_LIFETIME_SECONDS, now),
    )
    response.set_cookie(
        key=SESSION_COOKIE,
        value=token,
        max_age=SESSION_LIFETIME_SECONDS,
        httponly=True,
        secure=os.environ.get("APP_ENV", "development") == "production"
        or request.url.scheme == "https",
        samesite="strict",
        path="/",
    )


def _calculate_prediction(inputs: PredictionInput) -> dict[str, Any]:
    ph = inputs.ph
    moisture = inputs.moisture
    n = inputs.n
    phosphorus = inputs.p
    potassium = inputs.k
    temp = inputs.temp
    rain = inputs.rain

    soil_class = inputs.soil.value
    if inputs.soil is SoilType.auto:
        if ph < 5.7 and rain > 1800:
            soil_class = SoilType.laterite.value
        elif ph < 6.3 and rain > 1400:
            soil_class = SoilType.mountain.value
        elif ph >= 7.4 and moisture >= 45:
            soil_class = SoilType.black.value
        elif ph >= 6.8 and ph < 7.4 and rain < 750:
            soil_class = SoilType.mixed.value
        else:
            soil_class = SoilType.red.value

    n_status = "Low" if n < 280 else "Medium" if n <= 560 else "High"
    p_status = "Low" if phosphorus < 12 else "Medium" if phosphorus <= 25 else "High"
    k_status = "Low" if potassium < 110 else "Medium" if potassium <= 280 else "High"
    overall_fertility = (
        "Low"
        if n_status == "Low" and p_status == "Low"
        else "High"
        if n_status == "High" or p_status == "High"
        else "Moderate"
    )

    condition = (
        f"pH {ph:.1f} ({'Acidic' if ph < 6.0 else 'Alkaline' if ph > 7.5 else 'Neutral-Optimal'}). "
        f"Nutrient levels — Nitrogen: {n_status} ({n:g} kg/ha), "
        f"Phosphorus: {p_status} ({phosphorus:g} kg/ha), "
        f"Potassium: {k_status} ({potassium:g} kg/ha)."
    )
    fertilizer = (
        ("Supplement Nitrogen with split Urea or Neem-coated Urea. " if n_status == "Low" else "Maintain Nitrogen with basal organic compost. ")
        + ("Add DAP or Single Super Phosphate at sowing. " if p_status == "Low" else "Phosphorus is adequate; avoid excess P.")
        + (" Apply agricultural lime (2–3 t/ha) to correct acidity." if ph < 5.8 else " Apply gypsum & organic matter to buffer alkalinity." if ph > 8.0 else "")
    )
    improvement = (
        f"Incorporate 5–8 t/ha Farmyard Manure (FYM) or green manuring "
        f"to stabilize moisture (currently {moisture:g}%) and support microbial activity."
    )

    scored_crops = []
    for crop in CROP_RULES:
        score = 96.0
        if ph < crop["ph_min"]:
            score -= min(30, (crop["ph_min"] - ph) * 18)
        if ph > crop["ph_max"]:
            score -= min(30, (ph - crop["ph_max"]) * 18)
        if rain < crop["rain_min"]:
            score -= min(35, ((crop["rain_min"] - rain) / 300) * 15)
        if rain > crop["rain_max"]:
            score -= min(25, ((rain - crop["rain_max"]) / 600) * 12)
        if temp < crop["temp_min"] or temp > crop["temp_max"]:
            score -= 12
        score = max(42, min(97, math.floor(score + 0.5)))
        scored_crops.append({**crop, "score": score})

    scored_crops.sort(key=lambda crop: crop["score"], reverse=True)
    return {
        "soil_class": soil_class,
        "fertility": overall_fertility,
        "condition": condition,
        "fertilizer": fertilizer,
        "improvement": improvement,
        "nutrient_status": {
            "nitrogen": n_status,
            "phosphorus": p_status,
            "potassium": k_status,
        },
        "top_crops": scored_crops[:5],
        "experimental_ml": predict_experimental_crop(inputs.model_dump()),
    }


def _pdf_safe_text(value: Any) -> str:
    replacements = {
        "–": "-",
        "—": "-",
        "•": " / ",
        "°": " degrees",
        "’": "'",
        "×": "x",
    }
    text = str(value)
    for source, replacement in replacements.items():
        text = text.replace(source, replacement)
    return text.encode("latin-1", errors="replace").decode("latin-1")


def _district_report_pdf(district: dict[str, Any]) -> bytes:
    buffer = BytesIO()
    document = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        title=f"Soil report - {district['name']}",
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54,
    )
    styles = getSampleStyleSheet()
    story = [
        Paragraph(escape(_pdf_safe_text(f"{district['name']} Soil Report")), styles["Title"]),
        Spacer(1, 12),
        Paragraph(f"<b>Agro-climatic zone:</b> {escape(_pdf_safe_text(district['zone']))}", styles["BodyText"]),
        Paragraph(f"<b>Dominant soil:</b> {escape(_pdf_safe_text(district['soil']))}", styles["BodyText"]),
        Paragraph(f"<b>Approximate pH:</b> {escape(_pdf_safe_text(district['ph']))}", styles["BodyText"]),
        Paragraph(f"<b>Annual rainfall:</b> {escape(_pdf_safe_text(district['rain']))}", styles["BodyText"]),
        Paragraph(f"<b>Fertility:</b> {escape(_pdf_safe_text(district['fertility']))}", styles["BodyText"]),
        Spacer(1, 12),
        Paragraph("Approximate soil distribution", styles["Heading2"]),
    ]
    for soil_name, percentage in district["dist"]:
        story.append(
            Paragraph(
                escape(_pdf_safe_text(f"{soil_name}: {percentage}%")),
                styles["BodyText"],
            )
        )
    story.extend((Spacer(1, 12), Paragraph("Crop recommendations", styles["Heading2"])))
    for crop in district["crops"]:
        story.append(
            Paragraph(
                escape(_pdf_safe_text(
                    f"{crop['name']} - {crop['cat']}, {crop['season']}, suitability estimate {crop['score']}"
                )),
                styles["BodyText"],
            )
        )
    story.extend(
        (
            Spacer(1, 12),
            Paragraph(
                "District-level soil and crop suitability values are estimates. "
                "Confirm field conditions with a local soil test and current agronomic guidance.",
                styles["Italic"],
            ),
        )
    )
    document.build(story)
    return buffer.getvalue()


def create_app(database_path: str | Path | None = None) -> FastAPI:
    resolved_database_path = Path(
        database_path
        or os.environ.get("DATABASE_PATH")
        or DEFAULT_DATABASE_PATH
    ).resolve()
    is_production = os.environ.get("APP_ENV", "development") == "production"
    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        _initialize_database(app.state.database_path)
        if not DISTRICT_DATA_PATH.is_file():
            raise RuntimeError(f"District data file is missing: {DISTRICT_DATA_PATH}")
        yield

    app = FastAPI(
        title="Karnataka Soil Intelligence API",
        version="1.0.0",
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
        lifespan=lifespan,
    )
    app.state.database_path = resolved_database_path
    origins = os.environ.get("APP_ALLOWED_ORIGINS")
    app.state.allowed_origins = (
        {origin.strip().rstrip("/") for origin in origins.split(",") if origin.strip()}
        if origins
        else {"http://127.0.0.1:8000", "http://localhost:8000", "http://testserver"}
    )
    configured_hosts = os.environ.get("APP_ALLOWED_HOSTS")
    allowed_hosts = (
        [host.strip() for host in configured_hosts.split(",") if host.strip()]
        if configured_hosts
        else ["127.0.0.1", "localhost"] + ([] if is_production else ["testserver"])
    )
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=allowed_hosts)

    @app.middleware("http")
    async def security_headers(request: Request, call_next: Any) -> Response:
        response = await call_next(request)
        if request.url.path == "/" or request.url.path.endswith(".html"):
            response.headers["Cache-Control"] = "no-cache"
        elif request.url.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        response.headers["Cross-Origin-Opener-Policy"] = "same-origin"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; "
            "connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'"
        )
        if is_production:
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return response

    def get_db() -> Iterator[sqlite3.Connection]:
        connection = _connection(app.state.database_path)
        try:
            yield connection
        finally:
            connection.close()

    def current_user(
        request: Request,
        connection: sqlite3.Connection = Depends(get_db),
    ) -> dict[str, Any]:
        token = request.cookies.get(SESSION_COOKIE)
        if not token:
            raise HTTPException(status_code=401, detail="Authentication required")
        token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
        row = connection.execute(
            """
            SELECT u.id, u.email, u.audience
            FROM sessions AS s JOIN users AS u ON u.id = s.user_id
            WHERE s.token_hash = ? AND s.expires_at > ?
            """,
            (token_hash, int(time.time())),
        ).fetchone()
        if row is None:
            raise HTTPException(status_code=401, detail="Authentication required")
        return _public_user(row)

    @app.exception_handler(RequestValidationError)
    async def sanitized_validation_error(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        return JSONResponse(status_code=422, content={"detail": "Invalid request"})

    @app.get("/api/v1/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/favicon.ico", include_in_schema=False)
    def favicon() -> Response:
        svg = (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
            '<rect width="64" height="64" rx="12" fill="#356859"/>'
            '<path d="M32 50V22M32 32c-8-8-16-8-16-8 0 10 8 16 16 16m0-8c8-8 16-8 16-8 0 10-8 16-16 16"'
            ' fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
            '</svg>'
        )
        return Response(content=svg, media_type="image/svg+xml")

    @app.post("/api/v1/auth/register", status_code=201)
    def register(
        body: AccountInput,
        request: Request,
        response: Response,
        connection: sqlite3.Connection = Depends(get_db),
    ) -> dict[str, Any]:
        _check_origin(request)
        _check_rate_limit(connection, request, "register", maximum=5)
        email = str(body.email).strip().casefold()
        try:
            cursor = connection.execute(
                """
                INSERT INTO users(email, password_hash, audience, created_at)
                VALUES (?, ?, ?, ?)
                """,
                (email, _password_hash(body.password), body.audience.value, int(time.time())),
            )
        except sqlite3.IntegrityError as exc:
            raise HTTPException(
                status_code=409,
                detail="Unable to create an account with this email. Try signing in.",
            ) from exc
        user = {"id": cursor.lastrowid, "email": email, "audience": body.audience.value}
        _create_session(connection, request, response, user["id"])
        return user

    @app.post("/api/v1/auth/login")
    def login(
        body: LoginInput,
        request: Request,
        response: Response,
        connection: sqlite3.Connection = Depends(get_db),
    ) -> dict[str, Any]:
        _check_origin(request)
        _check_rate_limit(connection, request, "login", maximum=10)
        email = str(body.email).strip().casefold()
        row = connection.execute(
            "SELECT id, email, audience, password_hash FROM users WHERE email = ?",
            (email,),
        ).fetchone()
        stored_hash = row["password_hash"] if row else DUMMY_PASSWORD_HASH
        password_is_valid = _verify_password(body.password, stored_hash)
        if row is None or not password_is_valid:
            raise HTTPException(status_code=401, detail="Email or password is incorrect")
        _create_session(connection, request, response, row["id"])
        return _public_user(row)

    @app.get("/api/v1/auth/me")
    def who_am_i(user: dict[str, Any] = Depends(current_user)) -> dict[str, Any]:
        return user

    @app.get("/api/v1/auth/status")
    def auth_status(
        request: Request,
        connection: sqlite3.Connection = Depends(get_db),
    ) -> dict[str, Any]:
        token = request.cookies.get(SESSION_COOKIE)
        if not token:
            return {"authenticated": False, "user": None}
        token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
        row = connection.execute(
            """
            SELECT u.id, u.email, u.audience
            FROM sessions AS s JOIN users AS u ON u.id = s.user_id
            WHERE s.token_hash = ? AND s.expires_at > ?
            """,
            (token_hash, int(time.time())),
        ).fetchone()
        if row is None:
            return {"authenticated": False, "user": None}
        return {"authenticated": True, "user": _public_user(row)}

    @app.post("/api/v1/auth/logout")
    def logout(
        request: Request,
        response: Response,
        connection: sqlite3.Connection = Depends(get_db),
    ) -> dict[str, str]:
        _check_origin(request)
        token = request.cookies.get(SESSION_COOKIE)
        if token:
            token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
            connection.execute("DELETE FROM sessions WHERE token_hash = ?", (token_hash,))
        response.delete_cookie(
            key=SESSION_COOKIE,
            httponly=True,
            secure=os.environ.get("APP_ENV", "development") == "production"
            or request.url.scheme == "https",
            samesite="strict",
            path="/",
        )
        return {"status": "signed_out"}

    @app.get("/api/v1/districts")
    def list_districts() -> list[dict[str, Any]]:
        with DISTRICT_DATA_PATH.open(encoding="utf-8") as data_file:
            districts = json.load(data_file)
        return [
            {"name": name, **details}
            for name, details in sorted(districts.items())
        ]

    @app.get("/api/v1/districts/{district_name}")
    def get_district(district_name: str) -> dict[str, Any]:
        with DISTRICT_DATA_PATH.open(encoding="utf-8") as data_file:
            districts = json.load(data_file)
        district = districts.get(district_name)
        if district is None:
            raise HTTPException(status_code=404, detail="District not found")
        return {"name": district_name, **district}

    @app.get("/api/v1/districts/{district_name}/report.pdf")
    def download_district_report(district_name: str) -> Response:
        district = get_district(district_name)
        slug = re.sub(r"[^a-z0-9]+", "-", district_name.casefold()).strip("-")
        return Response(
            content=_district_report_pdf(district),
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="soil-report-{slug}.pdf"'},
        )

    @app.get("/api/v1/crops")
    def list_crops() -> list[dict[str, Any]]:
        return CROP_RULES

    @app.post("/api/v1/predictions")
    def predict(
        body: PredictionInput,
        request: Request,
        connection: sqlite3.Connection = Depends(get_db),
    ) -> dict[str, Any]:
        client_ip = request.client.host if request.client else "unknown"
        _check_rate_limit(connection, request, f"prediction:{client_ip}", maximum=60)
        return _calculate_prediction(body)

    @app.post("/api/v1/reports", status_code=201)
    def create_report(
        body: ReportInput,
        request: Request,
        user: dict[str, Any] = Depends(current_user),
        connection: sqlite3.Connection = Depends(get_db),
    ) -> dict[str, Any]:
        _check_origin(request)
        now = int(time.time())
        input_data = body.inputs.model_dump(mode="json")
        result_data = _calculate_prediction(body.inputs)
        cursor = connection.execute(
            """
            INSERT INTO reports(user_id, inputs_json, result_json, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (
                user["id"],
                json.dumps(input_data, separators=(",", ":")),
                json.dumps(result_data, separators=(",", ":")),
                now,
            ),
        )
        return {
            "id": cursor.lastrowid,
            "created_at": now,
            "inputs": input_data,
            "result": result_data,
        }

    @app.get("/api/v1/reports")
    def list_reports(
        user: dict[str, Any] = Depends(current_user),
        connection: sqlite3.Connection = Depends(get_db),
    ) -> list[dict[str, Any]]:
        rows = connection.execute(
            """
            SELECT id, inputs_json, result_json, created_at
            FROM reports WHERE user_id = ? ORDER BY created_at DESC, id DESC
            """,
            (user["id"],),
        ).fetchall()
        return [
            {
                "id": row["id"],
                "created_at": row["created_at"],
                "inputs": json.loads(row["inputs_json"]),
                "result": json.loads(row["result_json"]),
            }
            for row in rows
        ]

    @app.delete("/api/v1/reports/{report_id}", status_code=204)
    def delete_report(
        report_id: int,
        request: Request,
        user: dict[str, Any] = Depends(current_user),
        connection: sqlite3.Connection = Depends(get_db),
    ) -> Response:
        _check_origin(request)
        cursor = connection.execute(
            "DELETE FROM reports WHERE id = ? AND user_id = ?",
            (report_id, user["id"]),
        )
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Report not found")
        return Response(status_code=204)

    @app.get("/")
    def index() -> FileResponse:
        return FileResponse(PROJECT_ROOT / "index.html")

    for page_name in (
        "home_soil_map",
        "district_details_bengaluru_rural",
        "soil_prediction_crop_recommendations",
        "about_data_sources",
        "sign_in_karnataka_soil_intelligence",
        "farmer_profile",
    ):
        app.mount(
            f"/{page_name}",
            StaticFiles(directory=PROJECT_ROOT / page_name, html=True),
            name=page_name,
        )
    app.mount("/assets", StaticFiles(directory=PROJECT_ROOT / "assets"), name="assets")
    return app


app = create_app()
