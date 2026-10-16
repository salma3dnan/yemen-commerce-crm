# REST API reference

Base URL: `http://localhost:4000/api/v1`. Responses are JSON. The web app origin is restricted by `WEB_ORIGIN`; browser mutation requests with an `Origin` header must match that origin. The session cookie is `HttpOnly; SameSite=Lax` and marked `Secure` in production.

## Storefront

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | PostgreSQL connectivity |
| GET | `/categories` | Active category list |
| GET | `/products?search=&category=&slug=` | Published products, variants, prices and on-hand quantity |
| POST | `/auth/register` | Create customer account and session |
| POST | `/auth/login` | Create session |
| POST | `/auth/logout` | Revoke current session |
| GET | `/auth/me` | Current account and roles, or `null` |
| GET | `/account/orders` | Current customer's order snapshots |
| GET | `/account/orders/:id` | One owned order only |
| GET | `/account/wishlist` | Current customer's saved variants |
| POST | `/account/wishlist/:variantId` | Add or remove a saved variant |
| GET | `/cart` | Current authenticated customer's persistent active cart |
| PUT | `/cart` | Replace the authenticated cart after validating variants and available stock; send `items: [{variantId, quantity}]` |
| POST | `/orders/checkout` | Idempotent, transactional demo order; never charges a payment method |

Checkout body contains an `idempotencyKey`, `items: [{variantId, quantity}]`, and an address snapshot. Signed-in customer association comes from the session, never from a client-supplied customer ID.
Guest cart state remains browser-local. On sign-in, locally stored quantities are merged into the persistent account cart and revalidated against current inventory. Successful account checkout converts the active cart in the same transaction.

## Staff

Every staff route accepts either `x-admin-key: <ADMIN_API_KEY>` for local bootstrap or a signed-in session with a sufficient database role.

| Method | Path | Minimum roles |
| --- | --- | --- |
| GET | `/admin/overview` | `admin`, `manager` |
| GET | `/admin/products` | `admin`, `manager`, `inventory` |
| POST/PATCH | `/admin/products` | `admin`, `manager` |
| GET | `/admin/inventory`, `/admin/inventory/movements` | `admin`, `manager`, `inventory` |
| POST | `/admin/inventory/adjust` | `admin`, `manager`, `inventory` |
| GET | `/admin/orders` | `admin`, `manager`, `sales`, `support` |
| PATCH | `/admin/orders/:id` | `admin`, `manager`, `sales` |
| GET | `/admin/customers` | `admin`, `manager`, `support`, `sales` |
| GET/POST | `/admin/crm`, `/admin/crm/leads` | `admin`, `manager`, `sales` |
| PATCH | `/admin/crm/opportunities/:id` | `admin`, `manager`, `sales` |
| GET | `/admin/staff` | `admin` |
| PATCH | `/admin/staff/:id/roles` | `admin` |

The first local admin account is registered through the storefront, then assigned `admin` using the private setup key. Store only synthetic contact records in this demonstration. Do not use the bootstrap key in a public deployment.
