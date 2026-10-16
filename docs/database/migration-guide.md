# دليل migrations

1. اضبط `DATABASE_URL` في `apps/api/.env` إلى قاعدة التجارة المحلية المعزولة فقط. ملف `.env` مستثنى من Git. لا تعِد استخدام قاعدة مشروع آخر ولا تضع الأسرار في المستودع.
2. شغّل `npm.cmd run db:up` لتشغيل `postgres` من `docker-compose.local.yml` (127.0.0.1:55432، قاعدة `riwaq_commerce`، volume مستقل).
3. شغّل `npm.cmd run api:build` ثم `npm.cmd run db:migrate`. runner يقرأ SQL مرتبًا، يسجل كل نسخة في `schema_migrations`، ويطبق كل migration داخل transaction مع advisory lock. لا يوجد reset أو schema sync تلقائي.
4. `npm.cmd run db:seed` يضيف بيانات العرض المتكررة بأمان؛ راجع seed قبل استخدامه خارج بيئة العرض.
5. لمراجعة قاعدة معزولة، استخدم قاعدة/volume ومنفذ منفصلين، عيّن `DATABASE_URL` لتلك القاعدة في العملية نفسها، نفذ migrations ثم اختبر. لا تستخدم بيانات تطوير أو Flunex.
6. migrations جديدة مرقمة، قابلة لإعادة التطبيق بأمان قدر الإمكان، ومضافة فقط باستخدام `CREATE ... IF NOT EXISTS` أو تغييرات محافظة. تجنب DROP/إعادة تسمية/تضييق قيود على بيانات قائمة دون migration مرحلية ونسخة احتياطية.

لا ينفذ runner backup آليًا ولا يجري تحقق توافق بيانات قبل ترحيلات تحويلية؛ خطط النسخ/الاستعادة قبل بيئة إنتاج. لا تُسقط volume أو قاعدة كجزء من تشغيل الاختبارات.
