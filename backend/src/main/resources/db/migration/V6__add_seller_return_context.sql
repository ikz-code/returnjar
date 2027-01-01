-- Add seller return-request context to the existing personal returns model.
-- One user account can manage personal returns and seller cases without a
-- separate business account, schema, or authentication flow.

ALTER TABLE returns
    ADD COLUMN workflow_type VARCHAR(20) NOT NULL DEFAULT 'PERSONAL',
    ADD COLUMN issue_type VARCHAR(40),
    ADD COLUMN requested_resolution VARCHAR(30),
    ADD COLUMN response_due_at TIMESTAMPTZ,
    ADD COLUMN customer_name VARCHAR(160),
    ADD COLUMN customer_email VARCHAR(320),
    ADD COLUMN customer_message TEXT;

ALTER TABLE returns
    ADD CONSTRAINT ck_returns_workflow_type
        CHECK (workflow_type IN ('PERSONAL', 'SELLER')),
    ADD CONSTRAINT ck_returns_issue_type
        CHECK (issue_type IS NULL OR issue_type IN (
            'DAMAGED', 'DEFECTIVE', 'WRONG_ITEM', 'NOT_RECEIVED',
            'CHANGED_MIND', 'LATE_DELIVERY', 'REFUND_DELAY', 'OTHER'
        )),
    ADD CONSTRAINT ck_returns_requested_resolution
        CHECK (requested_resolution IS NULL OR requested_resolution IN (
            'REFUND', 'REPLACEMENT', 'EXCHANGE', 'INFORMATION', 'OTHER'
        )),
    ADD CONSTRAINT ck_returns_seller_customer_email
        CHECK (customer_email IS NULL OR customer_email = lower(trim(customer_email)));

-- Keep seller attention lists fast while preserving the existing order/user
-- ownership path and return_events audit timeline.
CREATE INDEX idx_returns_seller_attention
    ON returns (response_due_at, updated_at DESC)
    WHERE workflow_type = 'SELLER' AND status NOT IN ('COMPLETED', 'CANCELLED');

CREATE INDEX idx_returns_workflow_status
    ON returns (workflow_type, status, updated_at DESC);
