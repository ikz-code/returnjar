-- Core ReturnJar data model. Add future features with new migrations.
CREATE TABLE app_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(320) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    retailer VARCHAR(120) NOT NULL,
    order_number VARCHAR(160),
    ordered_at DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_orders_user_retailer_number
    ON orders (user_id, lower(retailer), order_number)
    WHERE order_number IS NOT NULL;
CREATE INDEX idx_orders_user ON orders (user_id);

CREATE TABLE returns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    item_name VARCHAR(240) NOT NULL,
    return_deadline DATE,
    status VARCHAR(30) NOT NULL DEFAULT 'TO_RETURN',
    item_value NUMERIC(12, 2),
    refund_amount NUMERIC(12, 2),
    refund_received_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_returns_item_value CHECK (item_value IS NULL OR item_value >= 0),
    CONSTRAINT ck_returns_refund_amount CHECK (refund_amount IS NULL OR refund_amount >= 0)
);
CREATE INDEX idx_returns_order ON returns (order_id);
CREATE INDEX idx_returns_status_deadline ON returns (status, return_deadline);

CREATE TABLE return_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    return_id UUID NOT NULL REFERENCES returns(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL,
    event_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    details JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX idx_return_events_timeline ON return_events (return_id, event_at);

CREATE TABLE email_imports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    source VARCHAR(30) NOT NULL,
    provider_message_id VARCHAR(320),
    status VARCHAR(30) NOT NULL DEFAULT 'RECEIVED',
    parsed_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    received_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX uq_email_import_message
    ON email_imports (user_id, source, provider_message_id)
    WHERE provider_message_id IS NOT NULL;
CREATE INDEX idx_email_imports_user_created ON email_imports (user_id, created_at DESC);
