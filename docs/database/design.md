# Relational design and executed local schema

The initial schema is applied locally through `db/migrations/001_initial.sql`; account wishlist support is in `002_accounts_wishlist.sql`. Synthetic catalog records and opening inventory have been seeded in the isolated `riwaq_commerce` database. Re-run `npm run db:migrate` to apply pending numbered migrations and `npm run db:seed` to apply the idempotent catalog seed.

The SQL below records the broader relational model. The local implementation is a working subset: it includes users, roles, sessions, customers, categories, products, variants, images, inventory and movements, orders and snapshots, simulated payments, events, leads, opportunities, activities, notes, notifications, audit events and wishlists. Email outbox and production backups remain planned.

## Model reference

This is a logical design, not an executed migration. All identifiers are UUID primary keys unless stated otherwise; all relationships below require foreign keys. Money uses numeric(14,2) with currency code; timestamps use timestamptz. Phone numbers and postal codes are text.

```mermaid
erDiagram
  USERS ||--o{ USER_ROLES : has
  ROLES ||--o{ USER_ROLES : grants
  USERS ||--o{ SESSIONS : authenticates
  USERS ||--o| CUSTOMERS : owns
  CUSTOMERS ||--o{ ADDRESSES : stores
  CATEGORIES o|--o{ CATEGORIES : parent
  CATEGORIES ||--o{ PRODUCTS : groups
  PRODUCTS ||--o{ PRODUCT_IMAGES : displays
  PRODUCTS ||--o{ VARIANTS : offers
  VARIANTS ||--|| INVENTORY : stocks
  VARIANTS ||--o{ STOCK_MOVEMENTS : records
  CUSTOMERS ||--o{ CARTS : owns
  CARTS ||--o{ CART_ITEMS : contains
  VARIANTS ||--o{ CART_ITEMS : references
  CUSTOMERS ||--o{ WISHLIST_ITEMS : saves
  VARIANTS ||--o{ WISHLIST_ITEMS : references
  CUSTOMERS ||--o{ ORDERS : places
  ORDERS ||--|{ ORDER_ITEMS : contains
  VARIANTS ||--o{ ORDER_ITEMS : references
  ORDERS ||--|| ORDER_ADDRESSES : snapshots
  ORDERS ||--o{ ORDER_EVENTS : tracks
  ORDERS ||--o{ PAYMENTS : simulates
  CUSTOMERS o|--o{ LEADS : converts
  LEADS ||--o{ OPPORTUNITIES : develops
  PIPELINE_STAGES ||--o{ OPPORTUNITIES : classifies
  LEADS ||--o{ INTERACTIONS : records
  LEADS ||--o{ ACTIVITIES : schedules
  LEADS ||--o{ LEAD_NOTES : documents
  USERS ||--o{ NOTIFICATIONS : receives
  USERS o|--o{ AUDIT_EVENTS : performs
  ORDERS ||--o{ EMAIL_OUTBOX : notifies
```

## Keys, dependencies and constraints

| Entity | Attributes and candidate keys / rules |
| --- | --- |
| users | id → normalized_email UNIQUE, password_hash, display_name, disabled_at; normalize email consistently. |
| roles / user_roles | role id → code UNIQUE; bridge PK(user_id, role_id). |
| sessions | id → user_id, token_hash UNIQUE, expires_at; never store raw session tokens. |
| customers / addresses | customer id → user_id UNIQUE, phone; address id → customer_id, recipient and address fields. |
| categories | id → parent_id nullable, slug UNIQUE, name_ar, name_en; prohibit self-parent and enforce cycle prevention in service/trigger. |
| products / images | product id → category_id, slug UNIQUE, title, description, published_at; image id → product_id, URL, alt, position. |
| variants | id → product_id, sku UNIQUE, label, price, compare_at_price nullable; price ≥ 0 and compare_at_price ≥ price when supplied. |
| inventory | variant_id PK/FK → on_hand; on_hand ≥ 0. |
| stock_movements | id → variant_id, signed_quantity, reason, actor_id, order_id nullable; quantity ≠ 0; immutable ledger. |
| carts / cart_items | cart id → customer_id, status; one active cart/customer via partial unique index; item PK(cart_id, variant_id) → quantity > 0. |
| wishlist_items | PK(customer_id, variant_id), created_at. |
| orders | id → customer_id, order_number UNIQUE, checkout_key UNIQUE, currency, status, subtotal, discount, shipping, total; amounts ≥ 0; total = subtotal - discount + shipping, discount ≤ subtotal. |
| order_items | id → order_id, variant_id, sku_snapshot, title_snapshot, variant_snapshot, unit_price, quantity; unit_price ≥ 0, quantity > 0. |
| order_addresses | order_id PK/FK → recipient, phone and shipping address snapshot; historical address independent of edits to customer address. |
| payments | id → order_id, idempotency_key UNIQUE, mode, status, amount; mode restricted to simulated; amount ≥ 0; partial unique successful payment/order. |
| order_events | id → order_id, status, actor_id nullable, occurred_at; explicit validated transitions. |
| leads | id → customer_id nullable, assigned_user_id, name, email, phone, status, source. |
| pipeline_stages | id → code UNIQUE, label, position UNIQUE. |
| opportunities | id → lead_id, stage_id, assigned_user_id, title, amount, currency, expected_close_at; amount ≥ 0. |
| interactions / activities / lead_notes | id → lead_id, author/assigned_user_id and atomic content; interactions record channel/time; activities record due_at/completed_at; notes store text. |
| notifications | id → recipient_user_id, order_id nullable, kind, message, read_at. |
| email_outbox | id → order_id, recipient, template_code, deduplication_key UNIQUE, status, attempt_count, next_attempt_at; attempts ≥ 0. |
| audit_events | id → actor_id nullable, entity_type, entity_id, action, occurred_at, request_id; append-only access. No credentials/personal payload dumps. |

## Normalization

1NF: each field is atomic; order lines, images, role memberships, notes and interactions are rows rather than arrays or JSON documents. Initial variants use a single descriptive label; structured multi-attribute options will require option/value bridges rather than comma-separated fields.

2NF: composite-key tables contain only attributes dependent on the full key. Cart quantity depends on both cart and variant; role membership contains no user email or role description.

3NF: category descriptions live in categories, user identities in users and pipeline labels in stages. Products do not duplicate category names; opportunities do not duplicate stage labels. Every non-key attribute describes its row's key rather than another non-key attribute.

Historical order names, SKU, price and delivery address are intentional immutable snapshots: they depend on the order-line/address identity at purchase time, not the current catalog/address. Stored order totals are controlled aggregate values validated in the checkout transaction; cross-row totals cannot be enforced with a simple CHECK constraint.

## Query-driven indexes and consistency

Index products(category_id, published_at), inventory PK, orders(customer_id, created_at DESC), order_items(order_id), order_events(order_id, occurred_at), leads(assigned_user_id, status), opportunities(stage_id, assigned_user_id), activities(assigned_user_id, due_at) WHERE completed_at IS NULL, notifications(recipient_user_id, created_at) WHERE read_at IS NULL, and email_outbox(status, next_attempt_at). Index FK columns used in joins/deletion checks. Validate search strategy against Arabic queries and EXPLAIN before adding full-text/trigram indexes.

Lock stock rows and check/decrement quantities atomically; transaction rollback must preserve stock on failure. Duplicate checkout/payment keys return the original result; competing requests must resolve through unique constraints. Cancellation/refund transitions must create compensating stock movements once. Restrict deletion of referenced products, customers and orders; prefer lifecycle status and documented retention. Cascade only ephemeral rows with clear ownership.

## Planned migration, seed and validation work

Versioned migrations: identities → catalog/inventory → carts/orders/payments → CRM → notifications/audit/indexes. Reproduce all migrations on two fresh isolated databases, compare resulting schema, seed deterministically, then run actual constraint tests. Include concurrent last-item checkout, repeated idempotency keys, rollback, invalid foreign keys, negative stock, ownership and immutable price snapshot tests.

Seed only synthetic identities and catalog records; create local demo credentials through environment input or a documented local generation step, never a public default admin password. Populate ledger and inventory consistently. Backup procedure will use pg_dump custom format on commerce_crm only, encrypted storage and pg_restore into a separate restore-check database; execute and verify counts/constraints before claiming restoration works. No backup/restore has run.
