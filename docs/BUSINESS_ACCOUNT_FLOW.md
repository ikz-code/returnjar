> **Implementation tracker (RJ-082):** Phase 1 is in progress on `feat/082-business-workspaces`. V7/V8 add workspace and membership persistence, backfill Personal workspaces, preserve legacy Personal inserts, and expose authenticated workspace listing and Business workspace creation. `X-Workspace-Id` membership validation, workspace-scoped returns/events/email-import reads, and Owner/Admin/Member/Viewer write permissions are implemented. Frontend account-type selection and workspace switching, business email-import creation, invites, and broader collaboration remain pending. Do not treat the flow as production-complete until remaining work and CI pass.

# Business Account Flow – Detailed Design Proposal

> **Status**: Foundation in PR #114; Personal/Business signup choice, Business workspace creation, workspace switcher, distinct Business dashboard context, and Bearer JWT frontend integration implemented on `feat/082-business-workspaces`. Signup choice, workspace-aware data validation tests, team collaboration, and production hardening remain open.  
> **Date**: 2027-01-01 (updated)  
> **Branch**: `docs/business-account-flow`  
> **Goal**: Existing accounts become **Personal**. Introduce proper **Business** workspaces while preserving every current personal workflow, data, and API contract.

---

## Table of Contents

1. [Overview & Goals](#1-overview--goals)
2. [Current State (What Already Exists)](#2-current-state-what-already-exists)
3. [Target Model](#3-target-model)
4. [Migration Strategy for Existing Users & Data](#4-migration-strategy-for-existing-users--data)
5. [Detailed User Flows – All Cases](#5-detailed-user-flows--all-cases)
6. [Workspace Switching & Context Rules](#6-workspace-switching--context-rules)
7. [Team & Collaboration Flows](#7-team--collaboration-flows)
8. [Data Model Changes](#8-data-model-changes)
9. [API Impact & Compatibility](#9-api-impact--compatibility)
10. [Frontend / UI Impact](#10-frontend--ui-impact)
11. [Edge Cases & Safety Rules](#11-edge-cases--safety-rules)
12. [Interaction with Existing SELLER Workflow](#12-interaction-with-existing-seller-workflow)
13. [Phased Rollout](#13-phased-rollout)
14. [Open Questions & Decisions Needed](#14-open-questions--decisions-needed)
15. [Success Metrics](#15-success-metrics)

---

## 1. Overview & Goals

### Primary Goal
Introduce a clean **Business account / workspace** model so that:

- Individual shoppers continue using ReturnJar exactly as they do today (Personal).
- Stores, small businesses, and teams can manage returns collaboratively under a shared Business workspace.
- One login can belong to multiple workspaces (Personal + one or more Business).

### Non-Goals (for initial phases)
- Full multi-tenant marketplace integrations
- White-label customer portals (Phase 3+)
- Complex billing / seat metering (Phase 3)
- Changing the current personal return experience in any breaking way

### Core Principles
1. **Zero disruption** for existing users and existing data.
2. **Strict data isolation** between workspaces.
3. **One identity, multiple workspaces**.
4. **Progressive disclosure** — Business features appear only inside a Business workspace.
5. **Backward-compatible APIs** during transition.

---

## 2. Current State (What Already Exists)

### Current Data Model (as of V6)
- `app_users` — single account identity (email + password_hash)
- `orders` — owned by `user_id`
- `returns` — belong to an order; has `workflow_type` (`PERSONAL` | `SELLER`)
- `return_events` — timeline
- `email_imports` — owned by `user_id`

### Current Ownership Rule
All reads/writes are scoped through:
```
returns → orders → orders.user_id = authenticated_user_id
email_imports.user_id = authenticated_user_id
```

### Current Lightweight “Seller” Path (V6)
V6 added seller-oriented columns on `returns` (`workflow_type`, `issue_type`, `customer_name`, etc.) so one personal account can also track seller-side cases without a separate account. This was intentionally lightweight and documented as “do not introduce separate business accounts yet”.

**This new Business Account design supersedes the need for the lightweight SELLER path as the long-term solution**, while remaining compatible with existing SELLER rows.

### Current Frontend Reality
- Dashboard is still largely in-memory / sample.
- Auth (register/login) exists on the backend but is not fully wired end-to-end in the production frontend experience yet.

---

## 3. Target Model

### Account vs Workspace

| Concept | Description |
|---------|-------------|
| **User (Identity)** | The login (email + password). One person = one `app_users` row. |
| **Workspace** | A container for returns, orders, customers, team members, settings. |
| **Personal Workspace** | Auto-created for every user. Contains the user’s own shopping returns. |
| **Business Workspace** | Explicitly created. Shared by a team. Has branding, roles, higher limits. |

### Relationship
```
User ──┬── Personal Workspace (always exists)
       ├── Business Workspace A (Owner)
       └── Business Workspace B (Member)
```

A user can be Owner of multiple Business workspaces and Member of others.

### Account Type Badge
- Personal workspace → badge “Personal”
- Business workspace → badge “Business” + workspace name

---

## 4. Migration Strategy for Existing Users & Data

### 4.1 Automatic Migration (Zero User Action Required)

When the feature is deployed:

1. For every existing row in `app_users`:
   - Create a `workspaces` row:
     - `type = 'PERSONAL'`
     - `name = 'Personal'` (or derived from email)
     - `owner_id = user.id`
   - Create a `workspace_members` row:
     - `role = 'OWNER'`
     - `user_id = user.id`

2. Backfill existing data:
   - Add `workspace_id` column to `orders`, `returns`, `email_imports` (and any future tables).
   - Set `workspace_id` = the newly created Personal workspace for that user.

3. Existing `workflow_type = 'SELLER'` rows stay exactly as they are. They simply live inside the user’s Personal workspace. Later, the UI can offer “Move these seller cases to a Business workspace” as an optional action.

### 4.2 First Login After Migration
- User logs in with the same email/password.
- JWT still identifies the user.
- System detects the user has only a Personal workspace → loads Personal experience (identical to today).
- Optional soft banner (dismissible, 14–30 days):
  > “Your account is now a **Personal** account. Want to manage returns for a store or team? Create a Business account.”

### 4.3 What Does Not Change for Existing Users
- All existing returns, orders, events, email imports remain visible and editable.
- Status update, delete, event timeline, email import review continue to work exactly the same.
- No password reset, no re-registration, no data loss.
- Mobile and desktop experience stays familiar.

---

## 5. Detailed User Flows – All Cases

### Case A: Brand-New User – Chooses Personal
1. Lands on sign-up.
2. Selects “I’m shopping for myself”.
3. Registers with email + password.
4. System creates:
   - `app_users` row
   - Personal workspace + OWNER membership
5. User lands in Personal dashboard (current experience).
6. Can later create a Business workspace from Settings or Switcher.

### Case B: Brand-New User – Chooses Business
1. Selects “I’m managing returns for a business”.
2. Additional fields: Business name (required), optional logo, optional industry.
3. System creates:
   - `app_users` row
   - Personal workspace (always, even if they chose Business)
   - Business workspace (name from form) + OWNER membership
4. User is immediately switched into the **Business** workspace.
5. Onboarding checklist is shown (invite team, add first return, set branding).

### Case C: Existing User (has Personal data) – Continues as Personal
- Logs in → Personal workspace loads.
- All previous returns appear.
- Can create Business workspace at any time without affecting existing data.

### Case D: Existing User – Creates a Business Workspace
1. From banner, Settings → “Create Business Account”, or Account Switcher → “Create Business Account”.
2. Modal:
   - Business / Store name (required)
   - Optional logo upload
   - Optional primary brand color
3. System creates new Business workspace + OWNER membership for current user.
4. User is switched into the new Business workspace.
5. Personal data remains completely untouched in the Personal workspace.
6. Optional prompt: “Would you like to move any existing seller cases into this Business workspace?” (only if `workflow_type = 'SELLER'` rows exist).

### Case E: User Already Has Personal + Business – Switches Between Them
1. Opens Account Switcher.
2. Sees list:
   - Personal
   - Acme Store (Business)
   - Another Store (Business)
3. Selects a different workspace.
4. Frontend reloads dashboard, navigation, and data scoped to the new `workspace_id`.
5. Current JWT remains valid (workspace context is either in a secondary claim, a header, or a separate “current workspace” preference stored server-side).

### Case F: Team Member Invitation (Invitee Already Has Account)
1. Owner/Admin invites `colleague@email.com` with role Member.
2. System creates pending invite record.
3. Email is sent with accept link containing token.
4. Colleague logs in (or is already logged in).
5. Accepts invite → `workspace_members` row is created with the chosen role.
6. Colleague now sees the Business workspace in their switcher.
7. Their own Personal workspace remains separate.

### Case G: Team Member Invitation (Invitee Has No Account)
1. Same invite email is sent.
2. Clicking the link opens a special sign-up page pre-filled with the invited email (read-only) and the workspace name.
3. User sets password → account is created → Personal workspace is auto-created → Business membership is added → user lands in the Business workspace.

### Case H: Owner Leaves / Transfers Ownership
- Owner can transfer ownership to another Admin/Member before leaving.
- Or soft-delete / archive the workspace (data retained for export).
- Hard delete only after confirmation + data export option.

### Case I: User Deletes Their Entire Account
- All Personal workspace data is deleted (or anonymized).
- For every Business workspace where they are the sole Owner → force transfer or archive.
- For workspaces where they are Member → just remove membership.

### Case J: Existing SELLER Rows (from V6)
- Continue to live inside the Personal workspace.
- UI can show a filter “Seller cases” inside Personal.
- Optional bulk action: “Move selected seller cases to [Business Workspace]”.
- Moving copies or re-parents the rows to the target Business workspace (decision needed: copy vs move).

---

## 6. Workspace Switching & Context Rules

### How Context Is Established
Recommended approach (simple + secure):

1. After login, client receives list of workspaces the user belongs to.
2. Client stores `current_workspace_id` in local storage / memory.
3. Every subsequent API request includes header:
   ```
   X-Workspace-Id: <uuid>
   ```
4. Backend validates that the authenticated user is a member of that workspace and has the required role for the action.
5. All repository queries add `AND workspace_id = :currentWorkspaceId`.

Alternative: encode `workspace_id` in a short-lived secondary claim or a workspace-scoped token. Header approach is simpler for Phase 1.

### Rules
- If header is missing → fall back to the user’s Personal workspace (safe default).
- If user is not a member of the requested workspace → 403.
- Switching workspace never changes the JWT subject (user identity stays the same).

---

## 7. Team & Collaboration Flows

### Roles (v1)

| Role    | Manage Team | Manage Billing | Create/Edit Returns | Delete Returns | View Reports | Invite |
|---------|-------------|----------------|---------------------|----------------|--------------|--------|
| Owner   | ✅          | ✅             | ✅                  | ✅             | ✅           | ✅     |
| Admin   | ✅          | ❌             | ✅                  | ✅             | ✅           | ✅     |
| Member  | ❌          | ❌             | ✅                  | ❌*            | ✅           | ❌     |
| Viewer  | ❌          | ❌             | ❌ (read-only)      | ❌             | ✅           | ❌     |

\* Member delete permission can be configurable later.

### Invite Flow Details
- Invite stores: `workspace_id`, `email`, `role`, `invited_by`, `token`, `expires_at`, `status`.
- Token is single-use and expires (e.g. 7–14 days).
- Accepting an invite while already logged in as a different email → clear error.
- Resend invite is allowed while status = PENDING.

### Activity Log (recommended even in Phase 1)
- Record: who invited whom, who joined, role changes, ownership transfers.

---

## 8. Data Model Changes

### New Tables

```sql
-- Workspaces
CREATE TABLE workspaces (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type            VARCHAR(20) NOT NULL CHECK (type IN ('PERSONAL', 'BUSINESS')),
    name            VARCHAR(160) NOT NULL,
    owner_id        UUID NOT NULL REFERENCES app_users(id),
    logo_url        TEXT,
    brand_color     VARCHAR(7),          -- e.g. #3B82F6
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Membership
CREATE TABLE workspace_members (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    role            VARCHAR(20) NOT NULL CHECK (role IN ('OWNER', 'ADMIN', 'MEMBER', 'VIEWER')),
    joined_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, user_id)
);

-- Pending invites
CREATE TABLE workspace_invites (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    email           VARCHAR(320) NOT NULL,
    role            VARCHAR(20) NOT NULL,
    invited_by      UUID NOT NULL REFERENCES app_users(id),
    token           VARCHAR(64) NOT NULL UNIQUE,
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    expires_at      TIMESTAMPTZ NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### Changes to Existing Tables

```sql
ALTER TABLE orders          ADD COLUMN workspace_id UUID REFERENCES workspaces(id);
ALTER TABLE returns         ADD COLUMN workspace_id UUID REFERENCES workspaces(id);
ALTER TABLE email_imports   ADD COLUMN workspace_id UUID REFERENCES workspaces(id);

-- After backfill:
ALTER TABLE orders          ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE returns         ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE email_imports   ALTER COLUMN workspace_id SET NOT NULL;

-- Indexes
CREATE INDEX idx_orders_workspace ON orders (workspace_id);
CREATE INDEX idx_returns_workspace ON returns (workspace_id);
CREATE INDEX idx_email_imports_workspace ON email_imports (workspace_id);
```

### Ownership Evolution
- Old rule: `orders.user_id = current_user`
- New rule: `orders.workspace_id = current_workspace` **AND** user is a member of that workspace with sufficient role.
- Keep `orders.user_id` (and `email_imports.user_id`) for a while as the “created_by” audit field.

### Optional Future: Customers Table (Phase 2)
```sql
CREATE TABLE customers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    UUID NOT NULL REFERENCES workspaces(id),
    name            VARCHAR(160),
    email           VARCHAR(320),
    phone           VARCHAR(40),
    notes           TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Then returns.customer_id FK (nullable)
```

---

## 9. API Impact & Compatibility

### Phase 1 Compatibility Strategy
- Existing endpoints continue to work.
- If `X-Workspace-Id` header is absent → backend uses the user’s Personal workspace (backward compatible).
- New endpoints are added under `/api/workspaces/...`.

### New / Updated Endpoints (illustrative)

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/workspaces` | List workspaces for current user |
| POST | `/api/workspaces` | Create Business workspace |
| GET | `/api/workspaces/{id}` | Workspace details |
| PATCH | `/api/workspaces/{id}` | Update name, logo, brand color |
| GET | `/api/workspaces/{id}/members` | List members |
| POST | `/api/workspaces/{id}/invites` | Create invite |
| POST | `/api/invites/{token}/accept` | Accept invite |
| GET | `/api/returns` | Now scoped by workspace (header or query) |
| ... | existing return endpoints | Same, but workspace-scoped |

### Auth Token
- JWT subject remains the user ID.
- No need to put workspace in the token for Phase 1 (header is enough).

---

## 10. Frontend / UI Impact

### Account Switcher (critical component)
- Always visible once the user has more than one workspace.
- Shows current workspace name + type badge.
- On mobile: bottom sheet or avatar menu.

### Navigation Differences

**Personal**
- Dashboard (simple)
- Returns
- Calendar / Reminders
- Settings

**Business**
- Dashboard (KPIs + activity)
- Returns (table + bulk + assignee)
- Customers (Phase 2)
- Team
- Reports
- Settings (Branding, Members, Billing)

### Visual Distinction
- Keep the same design system.
- Business workspace can optionally apply the brand color as accent.
- Clear badge so users never confuse Personal vs Business data.

### Onboarding Banner (existing users)
- Non-blocking, dismissible.
- Shown only in Personal workspace for a limited time.

---

## 11. Edge Cases & Safety Rules

| Scenario | Behavior |
|----------|----------|
| User has returns in Personal and creates Business | Personal data stays in Personal. No automatic move. |
| User tries to access workspace they left | 403 |
| Invite email already belongs to an existing member | Clear error “Already a member” |
| Owner is the only member and tries to leave | Must transfer ownership or delete/archive workspace first |
| Concurrent invites to same email | Latest valid token wins or both can be accepted (idempotent membership) |
| Token expired | “Invite expired – ask for a new one” |
| User is Viewer and tries to PATCH a return | 403 |
| Missing X-Workspace-Id header | Fall back to Personal workspace |
| User deletes account while Owner of Business | Block or force transfer/archive |
| Existing SELLER rows | Stay in Personal; optional later move action |
| Email import while in Business workspace | Import is attached to current Business workspace |
| Multiple devices | Each device can have its own selected workspace; server does not force a single global current workspace |

---

## 12. Interaction with Existing SELLER Workflow

V6 introduced `workflow_type = 'SELLER'` on the `returns` table as a lightweight way for one personal account to track seller-side cases.

**Recommendation under the new model:**

- Keep the columns for backward compatibility.
- Treat all existing SELLER rows as belonging to the user’s Personal workspace after migration.
- In the Personal UI, continue to support the seller case form if desired.
- In Business workspaces, the richer team + customer + reporting model becomes the preferred way to handle seller/customer returns.
- Provide an optional “Promote to Business workspace” action later.

This avoids breaking any data created under the V6 experiment while giving a clear upgrade path.

---

## 13. Phased Rollout

### Phase 1 – Foundation (Safe Migration)
- New tables: `workspaces`, `workspace_members`, `workspace_invites`
- Backfill Personal workspace for every existing user
- Add `workspace_id` to orders / returns / email_imports and backfill
- Account switcher UI
- Create Business workspace flow
- X-Workspace-Id header support + fallback to Personal
- All existing personal flows continue to work unchanged

### Phase 2 – Collaboration
- Team invites + role enforcement
- Business dashboard (basic KPIs)
- Enhanced returns list (assignee, bulk actions)
- Lightweight Customers entity
- Activity log

### Phase 3 – Differentiation & Monetization
- Branding (logo + color)
- Reports & export
- Public tracking links for customers
- Usage limits / billing
- Advanced permissions

---

## 14. Open Questions & Decisions Needed

1. **Multiple Business workspaces per user in v1?**  
   Recommended: Yes (Owner of multiple is common for multi-store sellers).

2. **Move vs Copy when promoting SELLER cases to Business?**  
   Recommended: Move (with confirmation) so there is a single source of truth.

3. **Should Personal workspace be hideable?**  
   Recommended: No – always keep it so the user has a private place.

4. **Default workspace after login**  
   Options: last-used workspace, or always Personal.  
   Recommended: last-used (stored per user).

5. **Billing model direction** (affects Phase 3 design)  
   Flat monthly / per-seat / usage-based / freemium with limits?

6. **Public customer tracking page** – Phase 2 or 3?

7. **Can a Business workspace exist without any Personal workspace?**  
   Recommended: No – every user always has a Personal workspace.

---

## 15. Success Metrics

- % of existing users who successfully log in after migration with zero data loss (target 100%)
- % of existing users who create at least one Business workspace within 30 / 90 days
- Invite acceptance rate
- Number of support tickets related to “I can’t find my returns” or “wrong account” (should stay near zero)
- Weekly active Business workspaces and average team size
- Retention of Personal-only users (should not drop)

---

## Appendix – Quick Reference: What Happens to Existing Data

| Existing Entity | After Migration |
|-----------------|-----------------|
| `app_users` row | Unchanged. Gains a Personal workspace. |
| `orders` | Gains `workspace_id` = user’s Personal workspace. |
| `returns` (PERSONAL) | Same. |
| `returns` (SELLER) | Same – stays in Personal workspace. |
| `return_events` | Unchanged (still linked via return_id). |
| `email_imports` | Gains `workspace_id` = user’s Personal workspace. |
| Auth tokens | Continue to work. Subject is still user_id. |

---

*This document is the detailed source of truth for the Business Account design. Update it as decisions are made and implementation progresses.*
