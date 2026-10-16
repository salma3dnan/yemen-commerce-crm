ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_id uuid;

CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE CHECK (code = upper(code) AND code ~ '^[A-Z0-9_-]{3,40}$'),
  discount_type text NOT NULL CHECK (discount_type IN ('percent','fixed')),
  discount_value numeric(14,2) NOT NULL CHECK (discount_value > 0),
  minimum_subtotal numeric(14,2) NOT NULL DEFAULT 0 CHECK (minimum_subtotal >= 0),
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz,
  max_redemptions integer CHECK (max_redemptions IS NULL OR max_redemptions > 0),
  per_customer_limit integer NOT NULL DEFAULT 1 CHECK (per_customer_limit > 0),
  active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES users,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at IS NULL OR ends_at > starts_at),
  CHECK (discount_type <> 'percent' OR discount_value <= 100)
);
ALTER TABLE orders ADD CONSTRAINT orders_coupon_id_fkey FOREIGN KEY (coupon_id) REFERENCES coupons ON DELETE RESTRICT;
CREATE INDEX IF NOT EXISTS coupons_active_window ON coupons(active,starts_at,ends_at);
CREATE TABLE IF NOT EXISTS coupon_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id uuid NOT NULL REFERENCES coupons ON DELETE RESTRICT,
  order_id uuid NOT NULL UNIQUE REFERENCES orders ON DELETE RESTRICT,
  customer_id uuid REFERENCES customers ON DELETE SET NULL,
  redeemed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS coupon_redemptions_customer ON coupon_redemptions(coupon_id,customer_id);

CREATE TABLE IF NOT EXISTS email_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_email text NOT NULL,
  template text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','disabled','sent','failed')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  provider_message_id text,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz
);
CREATE INDEX IF NOT EXISTS email_outbox_status_created ON email_outbox(status,created_at);

INSERT INTO coupons(code,discount_type,discount_value,minimum_subtotal,max_redemptions,per_customer_limit,active)
VALUES ('RIWAQ10','percent',10,100,500,1,true)
ON CONFLICT(code) DO NOTHING;

CREATE TABLE IF NOT EXISTS auth_rate_limits (
  bucket_hash char(64) PRIMARY KEY,
  attempts integer NOT NULL DEFAULT 0,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  locked_until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS auth_rate_limits_updated ON auth_rate_limits(updated_at);

CREATE INDEX IF NOT EXISTS leads_assigned_created ON leads(assigned_user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS activities_assigned_due ON activities(assigned_user_id,due_at);
CREATE INDEX IF NOT EXISTS opportunities_assigned_created ON opportunities(assigned_user_id,created_at DESC);
