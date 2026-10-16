# ERD الحالي

```mermaid
erDiagram
  USERS ||--o{ USER_ROLES : assigned
  ROLES ||--o{ USER_ROLES : grants
  USERS ||--o| CUSTOMERS : profile
  USERS ||--o{ SESSIONS : authenticates
  CUSTOMERS ||--o{ ADDRESSES : owns
  CUSTOMERS ||--o{ CARTS : owns
  CARTS ||--o{ CART_ITEMS : contains
  VARIANTS ||--o{ CART_ITEMS : selected
  CATEGORIES ||--o{ PRODUCTS : classifies
  CATEGORIES o|--o{ CATEGORIES : parent
  PRODUCTS ||--|{ VARIANTS : offers
  PRODUCTS ||--o{ PRODUCT_IMAGES : displays
  VARIANTS ||--|| INVENTORY : stock
  VARIANTS ||--o{ STOCK_MOVEMENTS : changes
  CUSTOMERS o|--o{ ORDERS : places
  ORDERS ||--|{ ORDER_ITEMS : snapshots
  VARIANTS ||--o{ ORDER_ITEMS : purchased_as
  ORDERS ||--o| ORDER_ADDRESSES : delivers_to
  ORDERS ||--o{ PAYMENTS : records
  ORDERS ||--o{ ORDER_EVENTS : history
  LEADS o|--o{ CUSTOMERS : converts_to
  LEADS ||--o{ OPPORTUNITIES : generates
  PIPELINE_STAGES ||--o{ OPPORTUNITIES : groups
  LEADS ||--o{ INTERACTIONS : contacts
  LEADS ||--o{ ACTIVITIES : follows_up
  LEADS ||--o{ LEAD_NOTES : documents
  USERS o|--o{ AUDIT_EVENTS : acts
```

المفاتيح الأساسية UUID ما لم يكن المفتاح المركب ظاهرًا في جداول الربط. كل العلاقات الخارجية معرفة في migrations. `ORDER_ITEMS` تحتفظ بلقطات اسم وSKU وvariant والسعر؛ أما صور المنتج وبيانات الكتالوج فتظل قابلة للتغيير. تمثل `ORDER_ADDRESSES` جدول `order_addresses` في SQL.

الجداول التشغيلية الإضافية: `notifications`, `wishlist_items`, `schema_migrations`. جداول carts موجودة لكنها غير موصولة بواجهة المتجر حتى الآن.
