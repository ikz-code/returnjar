-- Replace user-level order uniqueness with workspace-level uniqueness.
-- The previous index remains compatible during V7; V8 makes duplicate order
-- references possible across separate workspaces owned by the same person.
DROP INDEX IF EXISTS uq_orders_user_retailer_number;

CREATE UNIQUE INDEX uq_orders_workspace_retailer_number
    ON orders (workspace_id, lower(retailer), order_number)
    WHERE order_number IS NOT NULL;
