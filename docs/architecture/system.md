# System architecture and current implementation

## Implemented runtime

The workspace now contains a Next.js Arabic RTL store (`apps/web`), a NestJS REST API (`apps/api`), and an isolated PostgreSQL 17 service (`docker-compose.local.yml`). The API listens on port 4000, and the database binds only to loopback port 55432 with its own named volume. The pre-existing `docker-compose.yml` for `commerce_crm` remains untouched. Run the setup, migrations and seed commands in the root README. The local API `.env` is ignored by Git.

The Next.js client calls the API; it never connects directly to PostgreSQL. Catalog pages and the homepage read stored product rows. Account sessions use random opaque tokens stored as SHA-256 hashes and an HttpOnly cookie. Passwords use per-user salts and scrypt. Order, address, payment-simulation, inventory and audit records are written in one PostgreSQL transaction. Checkout locks stock rows in deterministic variant order and honors a unique idempotency key. Cancellation restores stock with a compensating movement.

Staff endpoints authorize either the private local setup key or an authenticated session carrying an allowed database role. Current role boundaries are enforced in the controller: inventory operations require `inventory`, `manager` or `admin`; CRM operations require `sales`, `manager` or `admin`; staff role changes require `admin`. The setup key intentionally bypasses role checks for local bootstrap and must remain private.

## Current limitations

The store uses a browser-local cart, not a server-persisted cart. Guests may place demo orders; authenticated orders attach to the customer account. Password reset, email delivery, production payment, full customer-address management, multi-option variants, product deletion/unpublishing, and Playwright journeys are not implemented. Login throttling is per API process and resets on restart; production should use shared persistent throttling. Audit records are written by application services but the local database owner can still alter them.

## Proposed follow-up architecture

Modular monolith in a TypeScript npm-workspaces repository:

```text
apps/web       Next.js storefront and administration; Tailwind CSS
apps/api       NestJS REST API
docs           Requirements, design, database, API, security and operations
tests          Playwright journeys and integration fixtures
```

PostgreSQL is the sole database. Persistence tooling selection and exact supported package versions remain to be verified before installation. No Redis, separate Express application, competing database or unnecessary microservices.

NestJS modules: identity, catalog, inventory, carts, orders, simulated-payments, customers, CRM, notifications and audit. Each separates controllers/DTO validation, application services, business rules and persistence access. API exposes versioned REST resources; frontend does not access PostgreSQL directly.

Use opaque high-entropy sessions stored hashed in PostgreSQL, HttpOnly cookies, Secure in production, SameSite and CSRF protection for cookie-authenticated mutations. Prefer same-origin browser API routing; explicitly restrict CORS if separate origins are necessary. Server guards enforce roles, ownership and assignments. Parameterized queries, request allowlists, login throttling and sanitized errors protect API boundaries. Audit entries exclude secrets and sensitive payloads.

Order creation locks affected variant stock rows in deterministic order, checks availability, and commits inventory movements, order snapshots, simulated payment result, audit entry and internal notification together. Durable email outbox records are sent after commit, with bounded retries and provider idempotency where available. Email disabled unless configuration and verified sender are ready. Environment placeholders will include RESEND_API_KEY and CONTACT_FROM_EMAIL; no existing institute credentials or DNS changes.

Frontend implementation starts only after reference approval. Use CSS transform/opacity motion first; add animation libraries only for demonstrated interaction needs. No initial 3D dependency. Local runtime is the target; Sites hosting does not replace the mandated Next.js/NestJS/PostgreSQL architecture.
