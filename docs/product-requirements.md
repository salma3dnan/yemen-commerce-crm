# Product requirements

## Scope and decisions

The product is Yemen Commerce & CRM, an independent fictional retailer platform. Proposed customer brand: «رِواق» (Riwaq), a curated home and daily-living store. Name availability is unverified. Saudi Arabia and SAR follow the later visual brief; business origin remains fictional Yemeni retail/distribution. Confirm this positioning during design approval.

Arabic RTL is primary; locale-aware formatting, layout direction and translation dictionaries prepare English LTR. Synthetic data must be visibly identified. Omit testimonials and ratings initially; show them only with explicit demo labeling and a supporting synthetic dataset.

## Roles

Customer owns addresses, cart, wishlist and orders. Sales staff manages assigned leads, opportunities, interactions and activities. Inventory staff manages catalog and stock. Administrator assigns roles and oversees orders, reporting and audit history. Permissions are enforced in the API, with resource ownership and assignment checks.

## Acceptance criteria by flow

| Flow | Acceptance criterion |
| --- | --- |
| Identity | Registration validates input; hashed passwords and opaque server sessions; login throttled; protected resources reject unauthorized callers. |
| Catalog | Published products support categories, text search, sorting, variants and accessible product galleries. |
| Shopping | Cart quantities and wishlist persist; server recalculates prices, availability and coupon eligibility. |
| Checkout | Valid address and idempotency key required; one transaction creates order snapshots, reserves/decrements stock and records simulated payment and notification. No real payment details collected. |
| Account | Customer sees only their own order history, details and tracking events. |
| Administration | Authorized staff can maintain products, categories and stock; stock changes require reason and audit history. |
| CRM | Staff creates leads, assigns follow-ups, records interactions and moves opportunities through explicit pipeline stages. |
| Notifications | Internal order notifications always available; missing email configuration does not block startup or checkout. |
| Accessibility | Keyboard operation, focus handling, labels, reduced motion, touch targets and RTL verified at 360, 390, 430, 768, 1024, 1440 and 1920px. |

## Delivery gates

1. Audit, requirements, reference mapping and initial database design (current).
2. Explicit reference-plan approval, then framework/database foundation and homepage only.
3. Local homepage desktop/mobile preview and explicit visual approval.
4. Remaining storefront, administration and CRM modules; REST integration.
5. Database integration tests, security tests and Playwright critical flows from the engineering brief.
6. Verify GitHub identity and repository visibility, create private repository if absent, commit milestones and normal push.
7. Prepare provider comparison and deployment configuration; public deployment requires explicit approval. No paid provisioning.

All twenty requested storefront routes remain in scope after homepage approval: home, products, category, product detail, search, wishlist, cart, checkout, login, registration, account, order history, order detail, about, contact, FAQ, shipping/returns, privacy, terms, and not-found.
