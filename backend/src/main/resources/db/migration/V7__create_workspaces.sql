-- Workspace foundation: every user keeps a Personal workspace and may create Business workspaces.
-- Existing records are backfilled before workspace_id becomes mandatory.

CREATE TABLE workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type VARCHAR(20) NOT NULL CHECK (type IN ('PERSONAL', 'BUSINESS')),
    name VARCHAR(160) NOT NULL,
    owner_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    logo_url TEXT,
    brand_color VARCHAR(7),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_workspaces_brand_color CHECK (brand_color IS NULL OR brand_color ~ '^#[0-9A-Fa-f]{6}$')
);

CREATE UNIQUE INDEX uq_workspaces_personal_owner
    ON workspaces(owner_id) WHERE type = 'PERSONAL';
CREATE INDEX idx_workspaces_owner ON workspaces(owner_id);

CREATE TABLE workspace_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('OWNER', 'ADMIN', 'MEMBER', 'VIEWER')),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, user_id)
);
CREATE INDEX idx_workspace_members_user ON workspace_members(user_id, workspace_id);

-- Store only a SHA-256 token digest; the raw invitation token is never persisted.
CREATE TABLE workspace_invites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    email VARCHAR(320) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'MEMBER', 'VIEWER')),
    invited_by UUID NOT NULL REFERENCES app_users(id),
    token_hash CHAR(64) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'ACCEPTED', 'REVOKED', 'EXPIRED')),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_workspace_invites_workspace_status
    ON workspace_invites(workspace_id, status, created_at DESC);

-- Create one Personal workspace for every existing identity.
INSERT INTO workspaces(type, name, owner_id)
SELECT 'PERSONAL', 'Personal', id FROM app_users
ON CONFLICT (owner_id) WHERE type = 'PERSONAL' DO NOTHING;

INSERT INTO workspace_members(workspace_id, user_id, role)
SELECT w.id, w.owner_id, 'OWNER'
FROM workspaces w
WHERE w.type = 'PERSONAL'
ON CONFLICT (workspace_id, user_id) DO NOTHING;

ALTER TABLE orders ADD COLUMN workspace_id UUID REFERENCES workspaces(id);
UPDATE orders o SET workspace_id = w.id
FROM workspaces w
WHERE w.type = 'PERSONAL' AND w.owner_id = o.user_id;
ALTER TABLE orders ALTER COLUMN workspace_id SET NOT NULL;
CREATE INDEX idx_orders_workspace ON orders(workspace_id);

ALTER TABLE returns ADD COLUMN workspace_id UUID REFERENCES workspaces(id);
UPDATE returns r SET workspace_id = o.workspace_id
FROM orders o WHERE o.id = r.order_id;
ALTER TABLE returns ALTER COLUMN workspace_id SET NOT NULL;
CREATE INDEX idx_returns_workspace ON returns(workspace_id);

ALTER TABLE email_imports ADD COLUMN workspace_id UUID REFERENCES workspaces(id);
UPDATE email_imports e SET workspace_id = w.id
FROM workspaces w
WHERE w.type = 'PERSONAL' AND w.owner_id = e.user_id;
ALTER TABLE email_imports ALTER COLUMN workspace_id SET NOT NULL;
CREATE INDEX idx_email_imports_workspace ON email_imports(workspace_id);

-- Preserve legacy insert paths: new identities and personal records receive their Personal workspace.
CREATE FUNCTION returnjar_create_personal_workspace() RETURNS trigger AS $$
DECLARE personal_id UUID;
BEGIN
    INSERT INTO workspaces(type, name, owner_id)
    VALUES ('PERSONAL', 'Personal', NEW.id)
    RETURNING id INTO personal_id;

    INSERT INTO workspace_members(workspace_id, user_id, role)
    VALUES (personal_id, NEW.id, 'OWNER');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_app_users_create_personal_workspace
AFTER INSERT ON app_users
FOR EACH ROW EXECUTE FUNCTION returnjar_create_personal_workspace();

CREATE FUNCTION returnjar_assign_personal_workspace() RETURNS trigger AS $$
BEGIN
    IF NEW.workspace_id IS NULL THEN
        SELECT id INTO NEW.workspace_id
        FROM workspaces
        WHERE owner_id = NEW.user_id AND type = 'PERSONAL';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_orders_assign_personal_workspace
BEFORE INSERT ON orders
FOR EACH ROW EXECUTE FUNCTION returnjar_assign_personal_workspace();

CREATE TRIGGER trg_email_imports_assign_personal_workspace
BEFORE INSERT ON email_imports
FOR EACH ROW EXECUTE FUNCTION returnjar_assign_personal_workspace();

CREATE FUNCTION returnjar_assign_return_workspace() RETURNS trigger AS $$
BEGIN
    IF NEW.workspace_id IS NULL THEN
        SELECT workspace_id INTO NEW.workspace_id FROM orders WHERE id = NEW.order_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_returns_assign_workspace
BEFORE INSERT ON returns
FOR EACH ROW EXECUTE FUNCTION returnjar_assign_return_workspace();
