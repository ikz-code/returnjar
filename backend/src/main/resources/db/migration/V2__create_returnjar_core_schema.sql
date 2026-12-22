-- ReturnJar core schema. V1 is intentionally retained as the migration baseline.
CREATE TABLE app_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(320) NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_app_users_email UNIQUE (email)
);

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    retailer VARCHAR(120) NOT NULL,
    order_number VARCHAR(160),
    ordered_at DATE,
    currency CHAR(3) NOT NULL DEFAULT 'USD',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_orders_currency CHECK (currency ~ '^[A-Z]{3}$')
);

CREATE UNIQUE INDEX uq_orders_user_retailer_number
    ON orders (user_id, lower(retailer), order_number)
    WHERE order_number IS NOT NULL;
CREATE INDEX idx_orders_user_ordered_at ON orders (user_id, ordered_at DESC);

CREATE TABLE returns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    retailer VARCHAR(120) NOT NULL,
    item_name VARCHAR(240) NOT NULL,
    order_number VARCHAR(160),
    return_deadline DATE,
    status VARCHAR(24) NOT NULL DEFAULT 'TO_RETURN',
    item_value NUMERIC(12, 2),
    currency CHAR(3) NOT NULL DEFAULT 'USD',
    refund_amount NUMERIC(12, 2),
    refund_received_at TIMESTAMPTZ,
    notes TEXT,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_returns_status CHECK (status IN ('TO_RETURN', 'REFUND_PENDING', 'COMPLETED')),
    CONSTRAINT ck_returns_item_value CHECK (item_value IS NULL OR item_value >= 0),
    CONSTRAINT ck_returns_refund_amount CHECK (refund_amount IS NULL OR refund_amount >= 0),
    CONSTRAINT ck_returns_currency CHECK (currency ~ '^[A-Z]{3}$')
);

CREATE INDEX idx_returns_user_status_deadline
    ON returns (user_id, status, return_deadline);
CREATE INDEX idx_returns_order_id ON returns (order_id);
CREATE INDEX idx_returns_user_updated_at ON returns (user_id, updated_at DESC);

CREATE TABLE return_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    return_id UUID NOT NULL REFERENCES returns(id) ON DELETE CASCADE,
    event_type VARCHAR(40) NOT NULL,
    event_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_return_events_type CHECK (
        event_type IN ('RETURN_CREATED', 'DEADLINE_SET', 'RETURN_STARTED',
                       'DROPPED_OFF', 'CARRIER_RECEIVED', 'REFUND_ISSUED',
                       'REFUND_RECEIVED', 'STATUS_CHANGED', 'NOTE_ADDED')
    )
);
CREATE INDEX idx_return_events_return_time ON return_events (return_id, event_at, id);

CREATE TABLE email_inboxes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    forwarding_address VARCHAR(320) NOT NULL UNIQUE,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_email_inboxes_user_id ON email_inboxes (user_id);

CREATE TABLE email_imports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    source VARCHAR(24) NOT NULL,
    provider_message_id VARCHAR(320),
    received_at TIMESTAMPTZ,
    processing_status VARCHAR(24) NOT NULL DEFAULT 'RECEIVED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_email_imports_source CHECK (source IN ('GMAIL', 'FORWARDED_EMAIL', 'EML', 'SCREENSHOT', 'MANUAL')),
    CONSTRAINT ck_email_imports_status CHECK (processing_status IN ('RECEIVED', 'PROCESSING', 'REVIEW', 'APPROVED', 'REJECTED', 'FAILED'))
);
CREATE UNIQUE INDEX uq_email_import_provider_message
    ON email_imports (user_id, source, provider_message_id)
    WHERE provider_message_id IS NOT NULL;
CREATE INDEX idx_email_imports_user_created ON email_imports (user_id, created_at DESC);

CREATE TABLE email_import_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    import_id UUID NOT NULL REFERENCES email_imports(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    return_id UUID REFERENCES returns(id) ON DELETE SET NULL,
    parsed_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    review_status VARCHAR(16) NOT NULL DEFAULT 'PENDING',
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_email_import_items_review CHECK (review_status IN ('PENDING', 'APPROVED', 'REJECTED'))
);
CREATE INDEX idx_email_import_items_import_review ON email_import_items (import_id, review_status);

CREATE TABLE retailer_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    retailer VARCHAR(120) NOT NULL,
    region CHAR(2) NOT NULL DEFAULT 'US',
    policy_url TEXT,
    summary TEXT,
    effective_from DATE,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_retailer_policy_version UNIQUE (retailer, region, effective_from)
);
