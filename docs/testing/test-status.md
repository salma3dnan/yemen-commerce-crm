# سجل الاختبارات

## قاعدة الاختبار المعزولة

استخدمت خدمة `test-postgres` على `127.0.0.1:55433` وقاعدة `riwaq_commerce_test` وvolume مستقلًا عن قاعدة التطوير. طُبقت migrations `001_initial` و`002_accounts_wishlist` ثم seed اصطناعي. لم تستخدم الاختبارات قاعدة التطوير أو Flunex. بعد الاختبار أوقفت API وNext الاختباريين؛ حاوية قاعدة الاختبار باقية لتسهيل إعادة التشغيل.

## نتيجة منفذة — 2026-10-17

`npm.cmd run test:e2e` — **5 passed** باستخدام Playwright/Chromium. خطوات تجهيز الخدمات والمتغيرات في [دليل التشغيل المحلي](local-run.md):

1. المتجر والبحث يقرآن منتجات الكتالوج من API الاختباري.
2. صور توثيقية للمتجر وتفاصيل المنتج ونظرة الإدارة وCRM.
3. تسجيل عميل، سلة محفوظة بالحساب وإعادة تحميلها، checkout يحولها، إظهار الطلب لمالكه فقط وإخفاؤه من حساب عميل آخر؛ إعادة متزامنة بمفتاح idempotency لا تنشئ طلبًا إضافيًا. تحقق إجمالي 95.00 SAR.
4. شراء متزامن لوحدة مخزون واحدة: طلب واحد ينجح والثاني يرفض، ثم تغيير سعر الإدارة يظهر بالكتالوج.
5. الحد يعيد 429 بعد خمس محاولات فاشلة متتالية.

كما نجح `npm.cmd run api:build` و`npm.cmd run build` (Next ولّد 28 مسارًا). لم تشمل المجموعة بعد كل رحلات المتجر والإدارة أو rollback/FK مباشرة، ولا تحل محل تغطية شاملة.

## أدلة بصرية

- `docs/portfolio/evidence/storefront-home.png`
- `docs/portfolio/evidence/storefront-mobile.png`
- `docs/portfolio/evidence/product-detail.png`
- `docs/portfolio/evidence/admin-overview.png`
- `docs/portfolio/evidence/crm-pipeline.png`

## تشغيل المجموعة مجددًا

الـtest DB يجب أن يكون جاهزًا ومهاجرًا ومعبأ ببيانات العرض. شغّل API والواجهة في نافذتين منفصلتين باتصال قاعدة الاختبار فقط:

```powershell
docker compose -f docker-compose.local.yml up -d test-postgres
$env:DATABASE_URL='postgres://riwaq_test:riwaq_test_only@127.0.0.1:55433/riwaq_commerce_test'
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run api:build
```

نافذة API:

```powershell
$env:DATABASE_URL='postgres://riwaq_test:riwaq_test_only@127.0.0.1:55433/riwaq_commerce_test'
$env:API_PORT='4002'
$env:WEB_ORIGIN='http://127.0.0.1:3002'
$env:ADMIN_API_KEY='playwright-test-only'
node apps/api/dist/main.js
```

نافذة Next:

```powershell
$env:NEXT_PUBLIC_API_URL='http://127.0.0.1:4002/api/v1'
node node_modules/next/dist/bin/next dev apps/web --hostname 127.0.0.1 --port 3002
```

ثم في نافذة ثالثة:

```powershell
$env:TEST_API_URL='http://127.0.0.1:4002/api/v1'
$env:TEST_WEB_URL='http://127.0.0.1:3002'
$env:TEST_ADMIN_KEY='playwright-test-only'
npm.cmd run test:e2e
```

هذه القيم محلية للاختبار فقط. لا تستخدمها في إنتاج أو قاعدة التطوير.
