# Karnataka Soil Intelligence backend

## Local architecture

The static pages and API are served from one FastAPI origin. SQLite stores accounts, opaque server-side sessions, rate-limit counters, and user-owned soil reports. The curated district profiles are read-only JSON data migrated from the existing map prototype.

The backend implementation is in `backend/main.py`; `backend/requirements.txt` lists Python dependencies, and `backend/tests/test_api.py` covers the security-sensitive flows.

## API

- `GET /api/v1/health`
- `GET /api/v1/districts` and `GET /api/v1/districts/{district_name}`
- `GET /api/v1/crops` and `POST /api/v1/predictions`
- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, and `POST /api/v1/auth/logout`
- `POST /api/v1/reports`, `GET /api/v1/reports`, and `DELETE /api/v1/reports/{report_id}`

Predictions are recalculated by the server. Report writes require an authenticated session and the report queries/deletes are scoped to that session's user ID.

## Security behavior

- Passwords use salted scrypt hashes; the browser never receives a password hash or session token.
- Sessions use random opaque tokens stored only as SHA-256 digests in SQLite. The cookie is HttpOnly, SameSite=Strict, and Secure for HTTPS/production.
- Unsafe requests require an allowed `Origin`; CORS is not enabled. Login, registration, and prediction endpoints have persistent SQLite rate limits.
- SQL uses bound parameters. Inputs are Pydantic validated, with generic validation errors that do not echo submitted values.
- Static serving is allowlisted to the index, frontend page folders, and assets; the backend directory, database, and dependencies are not exposed.
- Security headers and a script-src-self CSP are set. HSTS is only enabled when `APP_ENV=production`.
- Google sign-in is deliberately not simulated. Add a verified OAuth flow and configure its client ID server-side before enabling it.

## Local setup

See [README.md](./README.md) for the Windows setup and run commands. `APP_ALLOWED_ORIGINS` and `APP_ALLOWED_HOSTS` can override the local defaults with comma-separated production values. Use HTTPS at the production edge and set `APP_ENV=production`.

## Production limitations

The current backend is a local prototype, not a production deployment configuration. Before production, move from local SQLite to managed PostgreSQL, add deployment-grade shared rate limiting and backups, validate district/crop estimates, configure production origins/hosts and TLS, and complete an OAuth provider review if Google login is required. No payment, AI tool, or external prediction service is implemented.
