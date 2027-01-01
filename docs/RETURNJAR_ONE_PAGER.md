# ReturnJar
## Simplifying online return management

**A product concept and engineering overview**  
**Project:** ReturnJar · **Status:** In active development

### The problem

Online returns can mean searching through emails, remembering deadlines, checking shipment updates, and following up on refunds—often across several shopping platforms. The details are scattered, making it easy to miss a step.

### The idea

**ReturnJar brings return information together in one simple experience.** Its goal is to help shoppers organize returns, understand what needs attention, and follow each return from the initial confirmation through shipment and refund milestones.

### How it is designed to work

1. **Capture:** Import return-related information from an approved email workflow or manual entry.
2. **Review:** Extract likely order, item, deadline, and tracking details for the shopper to verify.
3. **Organize:** Keep item-level returns, deadlines, statuses, and history together.
4. **Track:** Add carrier-reported shipment updates when supported integrations are implemented.
5. **Follow up:** Make outstanding return and refund steps easier to see.

### Engineering foundation

The repository documents a separated web and backend architecture:

- **Frontend:** Static web assets configured for Cloudflare Pages.
- **Backend:** Java 21 and Spring Boot.
- **Database:** PostgreSQL with Flyway migrations; Supabase is the documented database host.
- **Authentication foundation:** BCrypt password hashing and short-lived HS256 bearer tokens.
- **Data model:** Five core tables—accounts, orders, item-level returns, return events, and email imports.
- **Testing:** Maven and Testcontainers for backend database integration tests, plus Playwright/GitHub Actions checks for frontend assets.

The data model supports multiple returnable items within one order, separate deadlines and refund states, and a return-event timeline. Imported email content is designed to remain a review draft until the shopper approves it.

### AI-assisted development

ChatGPT has been used as a development partner for product planning, architecture discussions, implementation support, debugging, UI refinement, and test planning. AI-generated suggestions are reviewed and validated; engineering decisions, testing, security, and product ownership remain human responsibilities.

### What comes next

Priorities include completing end-to-end frontend authentication, strengthening email import and review, refining the return dashboard, and evaluating carrier integrations such as FedEx. Carrier and retailer integrations are **roadmap items**, not claims of live functionality unless separately implemented and verified.

### Principles

**Simple experience · Shopper control · Account isolation · Reviewable imports · Verified integrations**

---

**Project repository:** [github.com/ikz-code/returnjar](https://github.com/ikz-code/returnjar)

*ReturnJar is an evolving project in active development. This overview describes its documented engineering foundation and intended direction; it is not a claim of production readiness or completed integrations.*
