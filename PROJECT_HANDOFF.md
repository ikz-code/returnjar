# Returnjar project handoff

Returnjar helps U.S. shoppers track online returns across retailers, meet return deadlines, and confirm that refunds arrive. Use **returnjar** in customer-facing copy. Existing Java package names, Docker identifiers, and some older application pages still use `returnsjar`.

## Open the preview

- `returnjar-coming-soon.html` is the standalone, shareable Coming Soon page. The logo and both teaser screens are embedded. Double-click it to open it without a server.
- `coming-soon.html` is the linked version. It opens `mock-dashboard.html` and `mock-return-detail.html`. Keep `mock-preview.css` and `assets/` beside those files.
- The sample is a $129 winter jacket that was too small. It is marked high value and due tomorrow. The mock screens use sample data.

## Run the full application locally

Install and start Docker. From the repository root:

```sh
sh scripts/start-docker.sh
docker compose --env-file .local/docker.env ps
```

Open [http://127.0.0.1:8768/](http://127.0.0.1:8768/) and create a local test account. The startup script generates local credentials, creates a persistent Docker volume, and starts the Java app and PostgreSQL. Flyway creates the tables on startup. Local credentials are kept under `.local/`.

```sh
docker compose --env-file .local/docker.env exec db psql -U returns_admin -d returns_log
```

In PostgreSQL, use `\dt` to list tables and `\q` to exit. To stop the containers while keeping the database volume:

```sh
docker compose --env-file .local/docker.env down
```

## Build the frontend and backend

The frontend and backend have separate source code and ship together. The browser loads the pages and JavaScript from Spring Boot, then calls the same origin's `/api/*` routes. Build a single Docker image or executable JAR.

| Part | Source | Build output |
|---|---|---|
| Frontend | Root HTML, CSS, JavaScript, and assets. React and TypeScript dashboard code lives in `frontend/`. | npm runs TypeScript checking and bundles the dashboard into `target/generated-frontend/assets/dashboard.js`. Maven packages that bundle and the static pages listed in `pom.xml` into the JAR. |
| Backend | Java 21 in `src/main/java/com/returnsjar/`. Controllers call services, and services call repositories. | Maven builds `target/returnsjar-0.1.0-SNAPSHOT.jar`. The running app connects to PostgreSQL and applies Flyway migrations. |

**Build and run with Docker.** From the repository root, run `sh scripts/start-docker.sh`. The Dockerfile builds the frontend with Node 24, builds the backend and packages the frontend with Maven, and adds Tesseract for screenshot imports. Open [http://127.0.0.1:8768/](http://127.0.0.1:8768/).

**Build locally for development.** Install Node 24, JDK 21, and Maven 3.9. Run the following from the repository root to see each build step:

```sh
npm ci
npm run build
mvn -DskipFrontend package
```

Or run `mvn clean package` by itself. The default Maven profile installs the npm dependencies and builds the frontend before packaging the JAR. When using `-DskipFrontend`, build the frontend first and leave `target/generated-frontend/` in place until Maven has finished.

**Run the JAR locally.** With PostgreSQL 17 installed, run the database startup script first. It defaults to the Apple Silicon Homebrew PostgreSQL path. Set `RETURNS_PG_BIN` to the directory containing your PostgreSQL binaries if your installation uses a different path.

```sh
sh scripts/start-local-db.sh
RETURNS_DB_PASSWORD="$(cat .local/app-db-password)" java -jar target/returnsjar-0.1.0-SNAPSHOT.jar
```

Open [http://127.0.0.1:8767/](http://127.0.0.1:8767/). For screenshot imports when running outside Docker, install Tesseract with English OCR data. The Coming Soon mockup can be opened directly without a build.

## Product requirements

| Area | Expected behavior |
|---|---|
| Dashboard | Show **To return**, **Refund pending**, and **Completed**. Make the next action and due date easy to see. Put urgent deadlines first and allow filtering or sorting by retailer. |
| Priority | Distinguish urgency from refund value. A return over $100 can display **High value** independently of its deadline or status. |
| Manual entry | Ask for retailer and an item name or order reference. Capture a known return deadline. If the item has no confirmed date, show **Check deadline**. |
| Timeline | Track deadline, handoff, and refund milestones. A shopper can update the status based on what happened. |
| Retailer policies | Show a policy in the app. Treat retailer guidance as general information and use the actual order or email to confirm its deadline. |
| Account | Signed-in shoppers see their saved returns. Preserve guest-to-account import if changing the guest flow. |
| Gmail search | Search return and refund mail from supported retailers, with 30 days as the default and 60 days as an option. The shopper reviews and chooses which messages to share. |
| Import | Support pasted confirmations and review drafts from `.eml` files, forwarded email when configured, and PNG/JPG screenshots. Review uncertain fields before saving. |
| Scope | Support manually tracked returns across stores. Automated retailer order lookup is a future integration. |

## Architecture and code map

- **Runtime:** Java 21, Spring Boot, Spring Security, PostgreSQL 17, Flyway, and Docker.
- **Frontend:** Root HTML/CSS and JavaScript, with React/TypeScript for dashboard components under `frontend/`. Spring Boot serves the frontend and REST API from the same origin.
- **REST layer:** `src/main/java/com/returnsjar/rest/` handles accounts, returns, and imports. `openapi.yaml` is the API contract.
- **Service layer:** `src/main/java/com/returnsjar/service/` contains account logic, return rules, email handling and parsing, and screenshot OCR. The Docker image contains Tesseract.
- **Data layer:** `src/main/java/com/returnsjar/data/` provides PostgreSQL access. App-owned queries are scoped to the signed-in account.
- **Security:** The application uses Spring Security sign-in, hashed passwords, session cookies, and CSRF protection.
- **Inbound email:** `deploy/email-worker.mjs` is the Cloudflare worker. It forwards a signed request to Spring. The app resolves the recipient alias, deduplicates mail, and prepares draft items for approval. Inbound forwarding requires a configured receiving domain and signing key.
- **Configuration:** `src/main/resources/application.properties` and `compose.yaml`. Runtime settings include `RETURNS_DB_URL`, `RETURNS_DB_USERNAME`, and `RETURNS_DB_PASSWORD`. Inbound email settings include `RETURNS_EMAIL_DOMAIN` and `RETURNS_EMAIL_SIGNING_KEY`.

## PostgreSQL

The canonical application migrations are in `src/main/resources/db/migration/`. The root `supabase/migrations/` directory is reference material from an earlier design.

| Table | Purpose |
|---|---|
| `app_users` | Accounts and password hashes |
| `orders` | Retailer order references and dates |
| `returns` | Item, status, deadline, and refund details |
| `return_events` | Timeline and change history |
| `email_inboxes` | Private forwarding addresses |
| `email_imports` | Source imports and deduplication |
| `email_import_items` | Parsed items and their review results |

One order can contain multiple tracked items. An import can yield multiple candidate items. Preserve owner checks, row version checks, and transactional updates when editing status or approving imports.

## Release plan

1. Start with a local build. Keep `.local/`, credentials, private forwarded emails, and account data out of version control.
2. When authorized to publish, use a private GitHub repository. Add GitHub Actions to build the app and run checks on pull requests.
3. For a managed launch, deploy the existing `Dockerfile` as a Render Web Service with managed PostgreSQL in the same region. Configure the app to bind to `0.0.0.0` and listen on the platform port, inject database settings through the host, and let Flyway migrate a fresh database.
4. For a Google Cloud demo, use Cloud Run and Neon PostgreSQL. For a Google-managed database, use Cloud SQL for PostgreSQL with the Java connector and keep credentials in Secret Manager.
5. Deploy the release branch after checks pass. Before inviting users, verify sign-up and sign-in, deadline handling, all three status states, import review, mobile layout, memory usage during OCR, and a database restore. If scaling beyond one instance, plan persistent sessions.
6. Configure the inbound forwarding domain and worker when ready to accept forwarded mail. Verify that messages reach the intended account and repeated deliveries produce no duplicate drafts.

## Start here when picking up work

The dependency-free UI model is in `frontend/`. Open `frontend/index.html`
directly in a browser to review the dashboard states and interactions. It uses
sample data and does not require a backend or separate repository. The real
React/TypeScript implementation should remain under `frontend/` and be packaged
into the Spring Boot application as described above.

Read `SYSTEM_DESIGN.md` for rationale and edge cases. Use `openapi.yaml` and the Spring Flyway migrations as the source of truth when the design notes differ from the code. Existing checks are `scripts/test-schema.sql` and `scripts/test-email-api.py`. Prioritize the shortest path from adding a return to knowing the next action and completing it before the deadline.
