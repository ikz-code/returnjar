# Return handoff assistant

## Product outcome

Help a person complete the physical return handoff, not merely remember a deadline. The experience is method-aware: a drop-off return guides the user to a valid drop-off route; a pickup return helps the user prepare the package and be present for the collection.

## Core model

Add optional, backward-compatible fields to each return:

- `handoff_method`: `UNKNOWN`, `DROPOFF`, or `PICKUP`.
- `handoff_provider`: carrier or retailer name, optional.
- `handoff_instructions`: user-confirmed instructions, optional.
- `handoff_location`: confirmed location/address, optional.
- `handoff_url`: trusted provider URL, optional.
- `pickup_at` and `pickup_window`: optional user-confirmed schedule.
- `label_type`: `QR`, `PRINTED_LABEL`, `NO_LABEL`, or `UNKNOWN`.
- `package_count`: positive integer, default 1.
- `package_ready_at`: timestamp set only when the user confirms readiness.
- `handoff_confirmed_at`: timestamp set only when the user confirms the carrier/store accepted the package.

Keep checklist state as structured JSON with a stable schema, or as per-package checklist records if multiple packages need independent preparation. Never overload the existing return status to represent preparation.

## Method-aware experience

### Drop-off

Show a clear next step and only verified or user-provided details:

1. Confirm the provider and whether the return needs a QR code, printed label, or no label.
2. Show the confirmed drop-off address and opening-hours source when available.
3. Offer a directions link only when a valid location URL/address is present.
4. Show packaging requirements from the retailer/carrier instructions; if none are known, say to check the return instructions rather than inventing a rule.
5. If no location is available, offer practical next steps: open the retailer's return instructions, choose a supported drop-off option, or contact the retailer/carrier.
6. Handle a closed/far location, no printer, missing QR/label, oversized/fragile item, and a missed deadline with clear recovery actions.
7. Ask the user to confirm the handoff separately; retain receipt/tracking details as proof.

Never show a pickup preparation prompt as the primary action for a drop-off return.

### Pickup

Show a package-readiness card, not a drop-off locator:

- Item and quantity match the return authorization.
- Required accessories/manuals are included when applicable.
- Item is protected for transit; fragile/large-item handling follows the provider's instructions.
- Package is sealed.
- Label is attached, or QR/driver-label instructions are ready, only as required by the provider.
- Package count is correct and each package is identified.
- Pickup date/window and handoff location are visible when confirmed.
- User knows where to leave the package and whether someone must be present, based on the provider's instructions.

The primary action is “Mark package ready”, which records preparation only. It must not change the return to RETURNED or REFUND_PENDING. Show “Pickup not scheduled” when there is no confirmed booking. For missed pickup, show “Pickup missed?” with actions to review provider instructions and reschedule through the provider; never claim a reschedule succeeded unless confirmed.

### Unknown method

Do not guess. Show a short “How are you returning it?” choice and keep the existing return status unchanged until the user selects a method. Allow users to change the method if the retailer later changes the arrangement.

## Lifecycle

Keep business/account workflow status independent from physical preparation:

- Return created
- Handoff method confirmed (optional)
- Preparation needed
- Package ready (optional)
- Handoff confirmed (user action)
- In transit / received (only from confirmed tracking or user-provided evidence)
- Refund pending
- Refund received / completed

Preparation and handoff are separate milestones. A checklist being complete is not proof of carrier acceptance. A pickup booking is not proof of collection.

## UI placement

- Keep the existing return card compact. Add a method chip and a method-specific next-action sentence.
- Put the full assistant inside the existing Return details dialog, above Edit.
- For pickup, use a compact checklist with progress and an explicit package-ready confirmation.
- For drop-off, show provider instructions, confirmed location and label type, plus recovery links/actions.
- Support multiple packages with one checklist per package; do not assume one return equals one parcel.
- Keep all actions keyboard accessible and usable on narrow mobile screens. Avoid a dense form; reveal only fields relevant to the selected method.

## API and persistence

- Add a versioned Flyway migration; never edit an applied migration.
- Return create/list/update responses must round-trip the new optional fields.
- Add authenticated, owner/workspace-scoped endpoints for updating handoff details and checklist/package readiness.
- Add audit events for method changes, package-ready confirmation, missed pickup, and handoff confirmation.
- Validate enum values, lengths, dates, package counts, and URL schemes server-side.
- Preserve existing Personal and Business workspace isolation. Do not accept a user/workspace ID from the browser as authorization.
- Keep legacy returns as `UNKNOWN` with no inferred carrier or packaging requirements.

## Safety and trust

- Do not scrape or infer a retailer's exact policy from a retailer name.
- Do not display an unverified location, opening hours, pickup slot, or carrier booking as fact.
- Do not ask users to share retailer passwords or payment credentials.
- Keep the user's original label/QR and receipt instructions accessible.
- Never mark a return as handed off because a checklist is complete.

## Test matrix

- Drop-off with QR code, printed label, and unknown label type.
- Drop-off with missing location, missing label, closed location, and oversized item.
- Pickup with no confirmed booking, confirmed window, multiple packages, and missed pickup.
- Checklist incomplete vs ready; readiness does not change return status.
- User confirms handoff; status changes only through the explicit handoff action.
- Method changed after creation; legacy return with no method.
- Seller/business workspace scoping and role authorization.
- Keyboard navigation, screen-reader labels, small mobile viewport, no horizontal overflow.
- Public/frontend source mirrors remain identical; backend migration and integration tests pass.


## Label printing helper

Printing should be a first-class recovery path for returns that require a physical label, but it must not assume every return needs one.

### User choices

When the provider requires a printed label, offer:

1. **Print at home** — download/open the original provider label, show a print checklist (correct page, readable barcode, do not scale/crop unless provider says otherwise), and let the user confirm it is attached.
2. **Print nearby** — help the user find a nearby public library or print shop. A library can be a low-cost option, but availability, hours, fees, printer access, and membership rules vary by location. Show these as unverified until confirmed from the library's official source.
3. **No printer?** — check whether the provider offers a QR-code / printer-free drop-off option. Do not promise that a QR alternative exists; send the user back to the return authorization/provider instructions to switch only if supported.

### Library-specific experience

- Explain that some libraries require a library card/member account, while others allow guest printing or paid public access.
- Show the official library printing page, current hours and fee details only when sourced from the library itself; otherwise label details “Please confirm with the library.”
- Do not imply a library membership is universally required or that a library will print shipping labels.
- Do not upload or transmit a user's label to a third-party print service automatically. Let the user open/download the label and choose what to share.
- Warn users that labels contain personal/order information; recommend using a trusted printer, signing out of public computers, and collecting every printed page.
- Offer a nearby print shop as a fallback when library printing is unavailable or the user does not have a qualifying membership.

### UX placement and completion

Show “Need to print your label?” only when label type is `PRINTED_LABEL` or the user says a label is required. Present “Print at home” and “Find a place to print” as distinct actions. The latter can open a location search for libraries and print shops; it must not invent a destination or claim a facility offers printing without confirmation.

Track printing separately from package readiness:
- Label needed
- Label opened/downloaded
- Label printed (user-confirmed)
- Label attached (user-confirmed)

Printing or attaching a label does not mark the package ready or the return handed off. For pickup, only show label printing if the pickup provider explicitly requires a printed label; many pickup workflows may use a driver-provided label or no label.
