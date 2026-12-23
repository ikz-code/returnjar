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

The browser uses Supabase Auth for email/password registration and sign-in.
`public/login.html` is the entry point; `public/protect.js` verifies the
current Supabase user before revealing the dashboard and redirects signed-out
visitors to sign in. The browser uses only the project's publishable key.
Never place a Supabase secret or service-role key in static assets.

The Java API accepts Supabase access tokens as bearer tokens. Spring Security
validates the JWT signature against the project's JWKS, checks the Supabase
issuer, the `authenticated` audience and role, and requires a UUID subject.
`GET /api/auth/me` returns the verified user identity. Set `SUPABASE_URL`
on the backend service; do not configure a second application password or JWT
secret.

In Supabase, `app_users.id` is linked to `auth.users.id`. A database
trigger creates the matching application account when a Supabase Auth user is
created. Row Level Security policies scope orders, returns, return events,
and email imports to the authenticated user. The backend must continue to
derive ownership from the verified JWT subject; never accept a user ID from
the browser as authorization.

Configure the Supabase Auth **Site URL** and **Redirect URLs** with the actual
Cloudflare Pages production origin and any preview/local origins used for
testing. The confirmation email redirects to `index.html`.

The existing dashboard still contains explicitly labelled demo/sample data;
authentication protects the route, but the static demo has not yet been
connected to the live returns API. Do not treat demo interactions as persisted
account data.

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
