# ReturnJar database design

The database starts with five core tables. Keep the first version small; add a
new Flyway migration only when a feature needs more structure.

## ER diagram

```mermaid
erDiagram
    APP_USERS ||--o{ ORDERS : owns
    ORDERS ||--o{ RETURNS : contains
    RETURNS ||--o{ RETURN_EVENTS : tracks
    APP_USERS ||--o{ EMAIL_IMPORTS : owns

    APP_USERS {
        uuid id PK
        varchar email UK
        text password_hash
        timestamptz created_at
    }
    ORDERS {
        uuid id PK
        uuid user_id FK
        varchar retailer
        varchar order_number
        date ordered_at
    }
    RETURNS {
        uuid id PK
        uuid order_id FK
        varchar item_name
        date return_deadline
        varchar status
        numeric item_value
        numeric refund_amount
    }
    RETURN_EVENTS {
        uuid id PK
        uuid return_id FK
        varchar event_type
        timestamptz event_at
        jsonb details
    }
    EMAIL_IMPORTS {
        uuid id PK
        uuid user_id FK
        varchar source
        varchar provider_message_id
        varchar status
        jsonb parsed_data
    }
```

## What each table does

- **app_users** — account identity.
- **orders** — retailer and order details. One order belongs to one account.
- **returns** — one row per item being returned. This allows different items in
  one order to have different deadlines and refund states.
- **return_events** — timeline history for a return.
- **email_imports** — incoming Gmail, forwarded email, screenshot, or manual
  import. Parsed content stays here as a review draft until the shopper
  approves it. Approval creates or updates orders and returns in one
  transaction.

## Real user workflows and database expectations

The database integration suite exercises these production-shaped scenarios
against a fresh disposable PostgreSQL 16 instance:

1. A shopper has an account and imports an order from a retailer.
2. One order contains multiple returnable items, each with its own deadline.
3. A shopper records handoff and refund milestones; each milestone is stored
   in `return_events` while the current return status and refund fields update.
4. Account-scoped repository queries join `returns -> orders` and filter by
   the user ID taken from the verified bearer token. Integration tests verify
   that another account cannot read, update, or delete a return, inspect its
   events, or read its email imports.
5. Repeated provider message IDs and duplicate retailer/order references are
   rejected by unique indexes.
6. Negative item values and refund amounts are rejected by database checks.
7. New status strings remain possible without a schema migration.

Run the suite from `backend/` with:

```sh
mvn --batch-mode verify
```

The integration test uses Testcontainers and requires Docker. GitHub Actions
runs it on pull requests that change backend files. It creates and destroys its
own PostgreSQL container; it does not connect to or modify Railway or Supabase.

## Keep it easy to extend

- Add a new Flyway migration (V3, V4, ...) for future tables or columns. Never
  edit a migration after it has been applied to a shared database.
- Keep retailer policy rules in application code initially. Add a
  `retailer_policies` table only when policies need to be managed or audited
  as data.
- Add a separate inbox/connected-account table only when real inbox linking or
  forwarding-address management is implemented.
- Keep parsed import JSON flexible while the import format evolves. Promote
  stable, frequently queried fields into columns later.
- Keep statuses and event types as strings. Validate allowed values in the
  application so adding a new state does not require a database enum change.
- Record timeline events rather than overwriting historical milestones.
- Store money as `NUMERIC(12, 2)`; store deadlines as `DATE` and actual event
  times as `TIMESTAMPTZ`.

## Account safety and hosting

The API uses Spring Security with stateless HS256 bearer tokens. Registration
stores BCrypt password hashes; login issues a 15-minute access token. Set
`RETURNJAR_JWT_SECRET` to a base64-encoded random secret containing at least
32 bytes (generate one with `openssl rand -base64 32`). Keep it in Railway's
secret environment configuration and never commit the real value.

The authenticated user ID comes only from the verified token subject. Never
accept an owner ID from browser input. `ReturnRepository` scopes return reads,
updates, and deletes through `returns -> orders -> app_users`;
`ReturnEventRepository` scopes timeline reads through the same ownership
relationship; and `EmailImportRepository` filters by the authenticated user.
New repositories and endpoints must follow the same rule.

Authentication integration tests exercise registration, password login,
valid and tampered bearer tokens, and protected account access. PostgreSQL
integration tests exercise two-account isolation for returns, events, and
imports, including blocked cross-account updates and deletes. These tests run
against disposable Testcontainers databases.

Railway hosts the Spring Boot API and Supabase hosts PostgreSQL. Keep database
credentials and the JWT signing secret in Railway environment variables. The
browser should call the Spring API, not query these tables directly. The
current frontend is not yet wired to this authentication API. If direct
browser-to-Supabase access is added later, implement and test Row Level
Security policies first.

## Migration rollout

V1 is the existing Flyway baseline. V2 creates the five core tables above.
Automated integration tests apply both migrations to an empty disposable
PostgreSQL database before shared or production rollout. Do not point these
tests at the shared Supabase database.
