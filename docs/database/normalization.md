# تقرير التطبيع

## الاعتماديات الوظيفية

- `users.id → email, password_hash, display_name, disabled_at`; البريد فريد.
- `roles.id → code, label_ar`; `user_roles(user_id,role_id)` مفتاح مركب يمنع تكرار الإسناد.
- `customers.id → user_id, phone`; المستخدم يرتبط بعميل واحد كحد أقصى.
- `categories.id → parent_id, slug, names, position`; slug فريد.
- `products.id → category_id, slug, titles, description`; slug فريد. variant مستقل: `variants.id → product_id, sku, label, price, currency` وSKU فريد.
- `inventory.variant_id → on_hand, updated_at`؛ كل variant له صف رصيد واحد.
- `orders.id → customer_id, order_number, checkout_key, currency, status, amounts, created_at`; رقم الطلب ومفتاح منع تكرار checkout فريدان.
- `order_items.id → order_id, variant_id, snapshots, unit_price, quantity`. اللقطات مقصودة لحفظ حقيقة الشراء؛ لا تعتمد القراءة التاريخية على الاسم/السعر الحالي للكتالوج.
- `leads.id → contact, status, owner`; `opportunities.id → lead_id, stage_id, title, amount, owner`.

## 1NF
كل حقل قيمة ذرية؛ المنتجات متعددة الصور والـvariants والأنشطة في صفوف منفصلة. لا توجد قوائم قيم مدمجة في الأعمدة. مصفوفة أدوار الموظف جدول ربط مستقل.

## 2NF
المفتاح المركب الوحيد `user_roles(user_id,role_id)`، ولا توجد أعمدة غير مفتاحية تعتمد على جزء من المفتاح. `cart_items(cart_id,variant_id)` و`wishlist_items(customer_id,variant_id)` مفاتيح مركبة وتخلو من اعتماد جزئي.

## 3NF وBCNF حيث يلائم
سمات المنتج لا تكرر وصف الفئة، وبيانات الدور منفصلة عن المستخدم، ومرحلة الفرصة مرجعية عبر `pipeline_stages`. المحددات الوظيفية الأساسية مفاتيح مرشحة فريدة، لذا الجداول المرجعية تحقق BCNF عمليًا. استثناءات اللقطات التاريخية (سعر/اسم المنتج في `order_items`) نسخ غير متغيرة مطلوبة قانونيًا/تجاريًا وليست مصدر بيانات الكتالوج الحالي. إجمالي الطلب تكرار مشتق عمدًا مع CHECK يضمن اتساقه ويُحسب في الخادم.

## تحسينات مستقبلية
تطبيع وسائل الاتصال المتعددة، صلاحيات permission مستقلة، وشحنات/خصومات عند دخول وظائفها الإنتاجية. لا تُضاف جداول شكلية قبل وجود تدفق أعمال واختبارات.
