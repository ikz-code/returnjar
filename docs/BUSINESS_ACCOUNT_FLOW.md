# Business Account Flow – Design Proposal

> **Status**: Proposal  
> **Date**: 2027-01-01  
> **Related**: Existing accounts become Personal accounts. New Business accounts are introduced as a separate workspace type.

---

## 1. Overview & Goals

### Goal
Introduce **Business accounts** so stores, small businesses, and teams can manage returns collaboratively, while keeping the current experience intact for individual shoppers.

### Account Types

| Type | Purpose | Users | Key Features |
|------|---------|-------|--------------|
| **Personal** (default) | Individual shopper tracking their own returns | Single user | Core tracking, reminders, history |
| **Business** | Store / team managing returns for customers or multiple locations | Owner + team members | Team roles, customer linking, reports, branding, higher limits |

### Core Principles
- **Zero disruption** for existing users → they automatically become Personal.
- **Clear separation** of data and UI between Personal and Business workspaces.
- **One login, multiple workspaces** (a user can have both a Personal and one or more Business workspaces).
- Progressive disclosure – Business features only appear inside a Business workspace.

---

## 2. High-Level User Flows

### 2.1 Existing User Migration (Automatic)
1. User logs in after the feature is live.
2. System marks their current account as `type: PERSONAL` and creates a Personal workspace if needed.
3. Soft banner appears (dismissible, shown for ~14–30 days):
   > “Your account is now a **Personal** account. Managing returns for a business? Create a Business account.”
4. Primary CTA: **Create Business Account**.

### 2.2 New User Sign-up
```
Sign-up screen
├── “I’m shopping for myself” → Personal account
└── “I’m managing returns for a business” → Business account path
    ├── Business name (required)
    ├── Optional logo
    ├── Industry / expected volume (optional)
    └── Create Business workspace + Owner role
```

### 2.3 Create Business Account (from Personal)
1. User clicks “Create Business Account” (from banner, settings, or account switcher).
2. Modal / page collects:
   - Business / Store name
   - Optional logo upload
   - Optional primary brand color
3. System creates a new **Business workspace** linked to the same user (Owner role).
4. User is switched into the new Business workspace.
5. Onboarding checklist appears (invite team, add first return, set branding, etc.).

### 2.4 Account / Workspace Switcher
- Always visible in the top bar / sidebar / avatar menu.
- Shows current workspace name + type badge (`Personal` or `Acme Store • Business`).
- Dropdown lists all workspaces the user belongs to.
- Actions: Switch, Create Business Account, Manage workspaces.

### 2.5 Team Invite & Accept Flow (Business only)
1. Owner/Admin invites by email + role (Admin / Member / Viewer).
2. Invitee receives email with accept link.
3. If invitee already has an account → joins the Business workspace.
4. If new → creates account and joins the workspace.
5. Activity log records the join.

### 2.6 Switching Context
- All returns, customers, reports, and settings are scoped to the **current workspace**.
- Switching workspaces reloads the dashboard and navigation appropriate to the type.
- No data leakage between Personal and Business.

---

## 3. Information Architecture

```
App
├── Personal Workspace
│   ├── Dashboard (personal)
│   ├── Returns
│   ├── Calendar / Reminders
│   └── Settings (profile, notifications, billing)
│
└── Business Workspace
    ├── Dashboard (KPIs, team activity, filters)
    ├── Returns (table view + bulk actions + customer link)
    ├── Customers
    ├── Team
    ├── Reports
    └── Settings
        ├── Branding (logo, colors)
        ├── Roles & permissions
        ├── Billing
        └── Workspace details
```

---

## 4. Key Screens & UI Notes

### Account Switcher
- Location: Top-right avatar menu or persistent sidebar item.
- Visual: Current workspace name + colored badge.
- Mobile: Bottom sheet or top bar overflow.

### Business Dashboard
- KPI cards: Open returns, Overdue, Completed this month, Team workload.
- Recent activity feed.
- Quick filters by assignee, status, customer, location.

### Returns List (Business)
- Prefer table / dense list view.
- Columns: Customer, Order #, Item, Status, Assigned to, Due date, Actions.
- Bulk select + actions (assign, export, mark complete).
- Ability to link a return to a Customer profile.

### Team Page
- List of members with role, last active, invite status.
- Invite form + role selector.
- Simple permission matrix (view-only for v1 is acceptable).

### Branding Settings
- Logo upload (used in emails and public tracking links).
- Primary color picker (optional white-label accents).

---

## 5. Roles & Permissions (Business)

| Role    | Manage Team | Manage Billing | Edit Returns | View Reports | Invite |
|---------|-------------|----------------|--------------|--------------|--------|
| Owner   | ✅          | ✅             | ✅           | ✅           | ✅     |
| Admin   | ✅          | ❌             | ✅           | ✅           | ✅     |
| Member  | ❌          | ❌             | ✅           | ✅           | ❌     |
| Viewer  | ❌          | ❌             | ❌ (view)    | ✅           | ❌     |

---

## 6. Data Model Implications (High Level)

- Introduce `Workspace` entity:
  - `id`, `name`, `type` (`PERSONAL` | `BUSINESS`), `owner_id`, `logo_url`, `brand_color`, `created_at`
- `WorkspaceMember`:
  - `workspace_id`, `user_id`, `role`, `joined_at`
- All core entities (`Return`, `Customer`, etc.) gain a `workspace_id` foreign key.
- Existing users get a Personal workspace created during migration.
- Row-level security / query filters always scoped by current workspace.

---

## 7. Phased Rollout

### Phase 1 – Foundation
- Workspace model + account type
- Automatic Personal migration for existing users
- Account switcher UI
- Create Business Account flow (basic)
- Data isolation

### Phase 2 – Core Business Features
- Team invites + roles
- Business dashboard + enhanced returns list
- Lightweight Customer entity
- Basic CSV export / simple reports

### Phase 3 – Differentiation
- Branding (logo + colors)
- Higher limits / usage metering
- Bulk operations
- Public customer tracking links
- Billing integration

---

## 8. Open Questions

1. Can one user own multiple Business workspaces in v1, or limit to one Business + one Personal?
2. Should public customer tracking pages be in Phase 2 or Phase 3?
3. Preferred monetization direction (flat monthly, per-seat, usage-based, freemium limits)?
4. Any existing design tokens / Figma components that the Business UI must follow?

---

## 9. Success Metrics (Suggested)

- % of existing users who create a Business workspace within 30 days
- Team invite acceptance rate
- Business workspace retention / weekly active returns
- Support tickets related to account confusion (should stay near zero)

---

*This document is a living proposal. Update as decisions are made.*
