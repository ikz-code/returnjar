# returnjar

## Preview deployments

The site is configured as a Cloudflare Pages static asset project in `wrangler.jsonc`, with `public/` as the output directory. When this repository is connected to Cloudflare Pages through its Git integration, pull requests should receive Cloudflare preview deployments automatically. Keep the production branch set to `main` and use the PR's generated preview URL for manual review before merging.

This repository's GitHub Actions checks validate the static files and run Playwright tests against a local copy of the same `public/` output. They do not deploy to Cloudflare. Cloudflare preview URLs and production deployment status must be confirmed in the Cloudflare Pages dashboard; do not treat a passing GitHub check as proof of a successful deployment.

## Backend

The backend uses Java 21, Spring Boot, PostgreSQL, and Flyway. Flyway applies
versioned migrations automatically when the application starts.

The core PostgreSQL schema is defined in
`backend/src/main/resources/db/migration/`:

- V1 establishes the Flyway migration baseline.
- V2 creates five core tables: accounts, orders, item-level returns, return
  events, and email imports.

See [docs/DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md) for the ER diagram,
relationships, real-user database scenarios, and Supabase/Railway deployment
notes. Keep the schema small and add new versioned migrations as features
require them. Do not edit a migration after it has been applied to a shared
database.

### Authentication and account isolation

The API exposes `POST /api/auth/register` and `POST /api/auth/login`.
Registration hashes passwords with BCrypt; successful registration/login
returns a 15-minute HS256 bearer token. Send it on protected requests as
`Authorization: Bearer <accessToken>`. `GET /api/account/me` returns the
identity verified from that token. Protected data routes include `GET /api/returns`, `GET /api/returns/{id}/events`, `PATCH /api/returns/{id}/status`, `DELETE /api/returns/{id}`, and `GET /api/email-imports`.

Set `RETURNJAR_JWT_SECRET` to a base64-encoded random secret with at least
32 bytes (generate it using `openssl rand -base64 32`). Keep the value in
Railway's secret environment variables. Do not use the example placeholder
as a production secret.

Account-owned repository queries derive the user ID from the verified token.
Return reads/updates/deletes are scoped through the owning order; event reads
are scoped through the return and order; email imports are scoped by owner.
Never accept a user ID from the browser as authorization.

The Testcontainers suites verify registration/login, invalid and tampered
tokens, protected endpoints, and two-account isolation for returns, events,
and email imports. They require Docker and run in the
`Backend database tests` GitHub Actions workflow. The frontend is not yet
connected to these auth endpoints, and no production auth rollout is implied.

### Run locally

Prerequisites: Java 21, Maven 3.9+, and a PostgreSQL database.

1. Create a PostgreSQL database named `returnjar` and a database user with
   permission to connect and create the Flyway schema history table.
2. Copy `.env.example` to `.env` and set the database URL, username, and
   password for your local database. `.env` is ignored by Git.
3. Export the values and start the API:

   ```sh
   set -a
   . ./.env
   set +a
   cd backend
   mvn spring-boot:run
   ```

### Run tests

Run all backend tests from `backend/`:

```sh
mvn --batch-mode verify
```

The database integration tests use Testcontainers to start a disposable
PostgreSQL 16 container, apply every Flyway migration, and exercise order,
multi-item return, refund timeline, account-scope query, import deduplication,
unique order references, and money constraints. Docker must be available.
These tests never connect to or modify Railway or shared Supabase data.

GitHub Actions runs the backend suite for pull requests that change
`backend/`.

### Run in Docker

Build the image from the repository root:

```sh
docker build -t returnjar-backend ./backend
```

Run it with environment variables for a PostgreSQL instance reachable from the
container. For a database running on the host, set
`SPRING_DATASOURCE_URL=jdbc:postgresql://host.docker.internal:5432/returnjar`
where `host.docker.internal` is available; on Linux, configure the Docker host
gateway or use a container network. Then run:

```sh
docker run --rm --env-file .env -p 8080:8080 returnjar-backend
```

The application listens on port `8080` by default (`PORT` can override it).
Container logs are written to standard output and can be collected by the
container runtime. For deployment, run the container on compatible backend
compute with PostgreSQL hosted separately; Cloudflare can provide public DNS
and supported edge services.

### Health APIs

| Method | Path | Behavior |
|---|---|---|
| `GET` | `/api/health` | Returns `200` and `{"status":"UP"}` when the application is running. |
| `GET` | `/api/health/db` | Queries PostgreSQL; returns `200` and `{"status":"UP"}` when reachable, or `503` and `{"status":"DOWN"}` otherwise. |

Database configuration is supplied through `SPRING_DATASOURCE_URL`,
`SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD`. No production
credentials are stored in the repository. The landing page is independent of
the backend and is not modified by backend builds or deployment.

## Contribution workflow

All work across ReturnJar repositories uses one shared, project-wide issue and branch sequence. See [docs/BRANCHING.md](docs/BRANCHING.md) before creating an issue, branch, or pull request.
