ALTER TABLE returns
    ADD COLUMN quantity INTEGER NOT NULL DEFAULT 1,
    ADD CONSTRAINT ck_returns_quantity_positive CHECK (quantity > 0);
