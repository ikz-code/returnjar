# ReturnJar product experience principles

This document records the current guest-demo behavior and the product boundaries
that should guide future UI and backend work. It is not a claim that the demo is
connected to production services.

## Customer journey principles

1. **Explain the value quickly.** Lead with the shopper outcome: keep return
   deadlines, handoffs, and refunds together.
2. **Keep sample and account data distinct.** Guest-demo records and previews
   are examples stored in the browser. Never describe them as imported,
   connected, or retailer-verified.
3. **Match preview context to the shopper's selection.** The selected retailer,
   sample confirmation, order reference, and displayed deadline must describe
   the same example.
4. **Review before creating a return.** Imported order details and extracted
   deadlines are candidates. A shopper must review and approve an import draft.
5. **Treat dates and policies carefully.** A missing date is not a deadline.
   Email/OCR dates remain unconfirmed until review; policy guidance is
   informational and must not override an order-specific date.
6. **Make the next action clear on every screen size.** Prioritize the return
   deadline and the next shopper action, with keyboard-visible focus and
   comfortably tappable controls.
7. **Preserve the UI/backend boundary.** The guest demo is a static browser
   experience. The Java backend owns authenticated account data, import
   processing, validation, and persistence.

## Current guest-demo behavior

- The dashboard starts with four retailer sample returns.
- The retailer selector in **Add return → From email → Search options** selects
  the sample retailer shown in the email preview.
- The preview is sample content only. It does not read Gmail, upload a message,
  or create a return. The preview's item, order reference, and deadline are
  sourced from that retailer's existing sample return.
- Selecting **All retailers** clears the preview and asks the shopper to choose
  a retailer, rather than showing an unrelated example.
- The separate **Find return in email** link opens Gmail in a new tab. It does
  not grant ReturnJar inbox access.
- Selecting a file in the demo currently places its filename in the paste
  area; it is not parsed by the guest UI.

## Backend integration boundary

The separate Java backend documents authenticated, owner-scoped return data,
Gmail search using a user-supplied access token, screenshot OCR, and import
draft review/approval. Gmail access tokens are passed per request and are not
persisted by the backend. The current guest-demo UI is not wired to these APIs;
do not imply that its preview or sample dashboard exercises those integrations.

## Quality checks for future changes

- Verify that the selected retailer and preview content always agree.
- Verify the no-selection state and the explicitly labeled sample-data state.
- Test the same interaction on desktop and a narrow mobile viewport.
- Keep `public/` and `frontend/` copies of HTML, CSS, and JavaScript synchronized.
- Keep imported data reviewable and attributable to its source before saving.
