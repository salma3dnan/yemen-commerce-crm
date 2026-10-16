INSERT INTO roles(code,label_ar) VALUES ('customer','عميل') ON CONFLICT(code) DO NOTHING;
CREATE TABLE IF NOT EXISTS wishlist_items(
  customer_id uuid NOT NULL REFERENCES customers ON DELETE CASCADE,
  variant_id uuid NOT NULL REFERENCES variants,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(customer_id,variant_id)
);
