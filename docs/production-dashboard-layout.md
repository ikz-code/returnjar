# ReturnJar production dashboard layout

The signed-in production dashboard must reuse the visual structure and design tokens of the guest demo rather than introducing a separate dashboard design.

## Required layout
1. Top navigation: ReturnJar jar logo on the left; authenticated **Sign out** action and **+ Add return** primary action on the right.
2. Main heading: “Get your money back” with the supporting sentence and due-soon count.
3. Quick links: Return policies and About ReturnJar.
4. Review emails action below the quick links.
5. Three status tabs: To return, Refund pending, Completed, each with a live count.
6. Platform filter and sort control.
7. Full-width return cards with retailer/product identity, deadline status badge, three-step Deadline → Sent → Refund timeline, primary “Mark as sent” action, “Add to calendar”, More menu, and Activity history.
8. Responsive layout must preserve the hierarchy on phone screens without horizontal scrolling.

## Demo vs production behavior
- Demo uses clearly identified sample records; changes are local/demo-only and no email inbox is connected.
- Production uses the same markup hierarchy, spacing, colors, typography, cards, and icon assets, but wires Sign out, Add return, status changes, calendar export, and activity history to authenticated backend APIs.
- Never present a demo-only action as a completed production integration.
- Keep the jar logo and favicon sourced from the shared ReturnJar SVG assets.
