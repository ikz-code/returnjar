# ReturnJar unified landing and data-model proposal

## Product direction

Keep one ReturnJar product, one login and one account model. Personal returns remain the default. A user can also create a seller-side customer return case by describing the request or choosing the seller workflow. Do not introduce separate business accounts, seller dashboards, or marketplace integrations for this MVP.

## Existing schema inspected

The current schema already has:
- `app_users`: authenticated account owner.
- `orders`: retailer/channel, order reference and order date, owned by a user.
- `returns`: item, deadline, status, value/refund, notes and quantity.
- `return_events`: append-only-style event timeline with JSON details.
- `email_imports`: user-scoped intake records and parsed JSON.

The current API creates and lists personal return records, updates status, and lists events. It does not yet expose seller-specific case fields or an inbound-email creation endpoint.

## Minimal additive change

Migration V6 adds the following nullable seller-case details to the existing `returns` table:
- `workflow_type`: `PERSONAL` (default) or `SELLER`.
- `issue_type`: controlled issue classification.
- `requested_resolution`: refund, replacement, exchange, information, or other.
- `response_due_at`: seller response deadline.
- `customer_name`, `customer_email`, `customer_message`: optional customer context.

Existing rows remain `PERSONAL`; existing API behaviour and ownership through `orders.user_id` remain intact. Seller cases reuse `orders`, `returns`, and `return_events`. The existing `retailer` field on orders can represent Etsy, eBay, Amazon, Shopify, or direct sales channel for this initial workflow.

## Deliberately not added

No new seller/business account table, team membership, marketplace API credentials, refund transaction table, policy cache, AI chat transcript table, or evidence attachment table. These would be premature before seller interviews and real usage. Do not store sensitive payment data or marketplace passwords.

## Next implementation sequence

1. Expose optional seller fields in create/list API DTOs and repository SQL, preserving defaults for personal flow.
2. Add seller case list filters and response-deadline sorting.
3. Add a seller case form that is discoverable from the unified experience, not a separate app.
4. Add response drafting as an assistant suggestion; never mark a refund or message sent unless a human confirms it.
5. Later, add evidence metadata and sourced, dated marketplace-policy references when the workflow is validated.

## Important implementation note

V6 is additive and database-only. The seller fields will not become usable through the API until the controller/repository and tests are updated. Keep the migration and this landing concept on the feature branch; do not merge or deploy as part of this initial experiment.
