# مخطط PostgreSQL الفعلي

المصدر التنفيذي هو ملفات SQL المرقمة في `db/migrations/`، والتطبيق يتصل مباشرة باستخدام `pg`. الأسعار والإجماليات `NUMERIC(14,2)`، المخزون `integer` بقيود تمنع السالب، المعرفات UUID، والتواريخ `timestamptz` بتوقيت UTC.

## الجداول

- الهوية: `users`, `roles`, `user_roles`, `sessions`; حسابات العملاء مرتبطة بـ `customers`, والعناوين في `addresses`.
- الكتالوج: `categories` ذاتية الارتباط للأب/الابن، `products` لكل منها فئة، `variants` بسعر وSKU، و`product_images` متعددة.
- المخزون: صف رصيد لكل variant في `inventory` وحركات موقعة في `stock_movements`؛ تحديث checkout والتعديل والإلغاء داخل معاملات.
- التجارة: `carts` و`cart_items` لسلة العميل المسجل، `orders`, `order_items` مع لقطات SKU والعنوان/السعر/الاسم، `order_addresses`, `payments` محاكاة فقط، `order_events`.
- CRM: `leads`, `pipeline_stages`, `opportunities`, `interactions`, `activities`, `lead_notes`.
- التشغيل: `audit_events`, `notifications`, `wishlist_items`, `schema_migrations`.

## قيود وفهارس جوهرية

مفاتيح فريدة للبريد وSKU وslug ورقم الطلب ومفتاح checkout؛ قيد عميل واحد لكل عربة نشطة؛ قيد كمية موجبة، سعر/قيمة غير سالبة، مخزون غير سالب، وقيد إجمالي الطلب (`total=subtotal-discount+shipping`). فهرس استعلام طلبات العميل بترتيب الإنشاء وفهرس عناصر الطلب. يحذف المستخدم جلساته وأدواره وعنوان العميل عند الحذف المسموح؛ يحتفظ بتاريخ الطلب ولقطاته باستخدام `RESTRICT`، وسجل الحركة مرتبط بالمنتج ولا يحذف ضمنيًا.

## الحدود المعروفة

المخطط لا يحتوي حتى الآن كوبونات/استردادات أو شحنات أو سجل محاولات دفع متعددة أو صلاحيات دقيقة مستقلة عن الدور. دورة الطلب الحالية تستخدم payment محاكاة واحدًا. لا يوجد حفظ عنوان checkout إلى دفتر عناوين العميل.
