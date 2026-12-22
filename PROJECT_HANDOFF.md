# ReturnJar project handoff

ReturnJar helps shoppers track retailer returns, deadlines, handoffs, and refunds. Keep changes small, mobile-friendly, and consistent with the approved ReturnJar UI source. Do not present sample data as live customer data.

## Current repository layout

- The existing public landing page is separate from the backend.
- `frontend/index.html`, `frontend/dashboard.js`, and `frontend/dashboard.css` are a standalone sample dashboard. The data is in memory; this UI is not connected to authentication or the API.
- `backend/` contains the Java 21 / Spring Boot API, PostgreSQL access, Flyway migrations, and Testcontainers tests.
- `docs/DATABASE_DESIGN.md` documents the five-table database model.

Do not follow older instructions that refer to a root-level Maven project, `src/main/java/com/returnsjar/`, `scripts/start-docker.sh`, or tables that are not in the current migrations.

## Backend API

Run the backend from `backend/`:

```sh
cp ../.env.example ../.env
# Set the PostgreSQL connection and RETURNJAR_JWT_SECRET in ../.env.
set -a
. ../.env
set +a
mvn spring-boot:run
```

The API listens on `PORT` (default `8080`). Required settings:

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `RETURNJAR_JWT_SECRET` — base64-encoded random key with at least 32 bytes. Generate with `openssl rand -base64 32`. Never commit the real secret.

Current routes:

| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/account/me` | Bearer token |
| GET | `/api/returns` | Bearer token |
| GET | `/api/returns/{id}/events` | Bearer token |
| PATCH | `/api/returns/{id}/status` | Bearer token |
| DELETE | `/api/returns/{id}` | Bearer token |
| GET | `/api/email-imports` | Bearer token |
| GET | `/api/health` | Public |
| GET | `/api/health/db` | Public |

Authentication uses BCrypt password hashes and stateless HS256 access tokens that expire after 15 minutes. The verified token subject is the account ID. Never accept an owner ID from request data.

## Account isolation rules

- Scope return reads, status updates, and deletes through `returns -> orders -> orders.user_id`.
- Scope return-event reads through `return_events -> returns -> orders -> orders.user_id`.
- Scope email-import reads directly with `email_imports.user_id`.
- Return 404 when a caller attempts to update or delete another account's return.
- Apply the same ownership rule to every new endpoint and repository method. Do not rely on frontend filtering.
- The browser should call the Spring API, not query Supabase tables directly.

The frontend is not yet connected to these auth routes. Order creation, full return CRUD, email import processing, password reset, email verification, rate limiting, and token revocation/rotation are not implemented.

## Database

Flyway migrations live in `backend/src/main/resources/db/migration/`. V2 creates five core tables:

- `app_users` — account identity and password hash.
- `orders` — retailer order references, owned by an account.
- `returns` — returnable items belonging to an order.
- `return_events` — return timeline.
- `email_imports` — imported message metadata and parsed draft data.

Keep the schema small. Add future changes through new Flyway migrations; never edit a migration after it has been applied to a shared database.

## Tests

From `backend/`:

```sh
mvn --batch-mode --no-transfer-progress verify
```

Docker is required. Testcontainers starts disposable PostgreSQL instances to apply migrations and test real database behavior, authentication, protected routes, and two-account isolation. Tests must not connect to Railway or the shared Supabase project.

The pull-request CI workflow runs both static-site validation and the backend/PostgreSQL suite. A code change is not considered verified until the corresponding GitHub Actions run passes.

## Hosting and release safety

The intended architecture is Cloudflare for the public frontend, Railway for the Spring API, and Supabase PostgreSQL for persistence. Verify the actual connection and deployment state before claiming anything is live. Keep database credentials and the JWT signing secret in Railway environment variables. Do not apply migrations to shared Supabase until the disposable PostgreSQL suite passes and the target project is explicitly confirmed as safe.

Before inviting customers, connect the approved frontend to the API and test registration, login, logout/token expiry, account isolation, return workflows, email import consent, mobile layouts, backups, and recovery.
