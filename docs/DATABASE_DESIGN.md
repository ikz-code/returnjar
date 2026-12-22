# ReturnJar database design

This document describes the PostgreSQL schema created by Flyway migration
`V2__create_returnjar_core_schema.sql`. The migration is additive: keep the
already-applied V1 baseline unchanged.

## Entity relationship diagram

```mermaid
erDiagram
    APP_USERS ||--o{ ORDERS : places
    APP_USERS ||--o{ RETURNS : owns
    ORDERS o|--o{ RETURNS : contains
    RETURNS ||--o{ RETURN_EVENTS : records
    APP_USERS ||--o{ EMAIL_INBOXES : configures
    APP_USERS ||--o{ EMAIL_IMPORTS : owns
    EMAIL_IMPORTS ||--o{ EMAIL_IMPORT_ITEMS : parses
    ORDERS o|--o{ EMAIL_IMPORT_ITEMS : suggests
    RETURNS o|--o{ EMAIL_IMPORT_ITEMS : suggests

    APP_USERS {
        uuid id PK
        varchar email UK
        text password_hash
        timestamptz created_at
        timestamptz updated_at
    }
    ORDERS {
        uuid id PK
        uuid user_id FK
        varchar retailer
        varchar order_number
        date ordered_at
        char currency
    }
    RETURNS {
        uuid id PK
        uuid user_id FK
        uuid order_id FK
        varchar item_name
        date return_deadline
        varchar status
        numeric item_value
        numeric refund_amount
        bigint version
    }
    RETURN_EVENTS {
        uuid id PK
        uuid return_id FK
        varchar event_type
        timestamptz event_at
        jsonb details
    }
    EMAIL_INBOXES {
        uuid id PK
        uuid user_id FK
        varchar forwarding_address UK
        timestamptz verified_at
    }
    EMAIL_IMPORTS {
        uuid id PK
        uuid user_id FK
        varchar source
        varchar provider_message_id
        varchar processing_status
    }
    EMAIL_IMPORT_ITEMS {
        uuid id PK
        uuid import_id FK
        uuid order_id FK
        uuid return_id FK
        jsonb parsed_data
        varchar review_status
    }
    RETAILER_POLICIES {
        uuid id PK
        varchar retailer
        char region
        text policy_url
        date effective_from
    }
```

## Ownership and lifecycle

- Every order, return, inbox, and import belongs to one application account.
- An order can have many return records. A return is tracked per item because
  items in one order can have different return windows and outcomes.
- A return event is a timeline entry. Add events for milestones; do not rewrite
  old events when the current return status changes.
- An email import can produce multiple candidate items. Parsed data is not
  customer data until the shopper approves it.
- The provider message key is unique per account and source when supplied, so
  repeated deliveries do not create duplicate imports.
- Import approval and the resulting order/return writes must happen in one
  database transaction.

## Data rules

- Use UUID primary keys and foreign keys.
- Use `DATE` for retailer/order return deadlines and `TIMESTAMPTZ` for actual
  events and audit timestamps.
- Store money as `NUMERIC(12, 2)` with an ISO 4217 currency code, not floating
  point.
- Status and source values are constrained in PostgreSQL. Keep application
  enums aligned with these values.
- The `version` column on returns supports optimistic locking; update with
  `WHERE id = ? AND version = ?` and increment the version.
- Query account-owned records using the authenticated account ID. Never accept
  an owner ID from an untrusted request body as authorization.
- Keep event history append-only in application services. Restrict database
  permissions so ordinary application paths cannot update/delete timeline
  rows if stronger enforcement is required.

## Supabase and Railway

Railway runs the Spring Boot API; Supabase provides PostgreSQL. Configure the
JDBC URL, username, and password as Railway environment variables, never as
committed files. Run Flyway from the API against the Supabase database.

The browser should call the Spring API rather than connecting directly to
these tables. The API must enforce account ownership on every read and write.
If direct browser-to-Supabase access is introduced later, add and test RLS
policies for every user-owned table before enabling it. Do not mix Supabase
Auth and Spring-managed passwords without an explicit authentication design.

## Migration and rollout

1. V1 is already the baseline; do not edit it.
2. V2 creates the core schema for a fresh database and applies after V1.
3. Back up the Supabase database before applying migrations to a shared
   environment.
4. Verify Flyway history and table/index creation in a staging database before
   production rollout.
