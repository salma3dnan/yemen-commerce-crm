# التشغيل المحلي

استخدم PowerShell و`npm.cmd`.

## بيئة المتجر المحلية

```powershell
npm.cmd run setup:local
npm.cmd run db:up
npm.cmd run api:build
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run api:dev
```

في نافذة ثانية: `npm.cmd run dev`.

العناوين المعتادة: Next `http://localhost:3000`، API `http://localhost:4000/api/v1/health`، PostgreSQL `127.0.0.1:55432`. افحص المنفذ قبل التشغيل، فهذه أرقام الإعداد وليست ضمانًا بأنها متاحة. البريد والدفع الحقيقيان غير مفعّلين؛ checkout محاكاة فقط.

## Playwright

اختبارات المتصفح تتطلب Chromium، وقاعدة اختبار مستقلة ومنفذ API/Next بديلين. اتبع [خطوات الاختبار كاملة](test-status.md)؛ لا تشغلها على قاعدة التطوير. ينشئ الاختبار سجلات اصطناعية فريدة ولا يحذف أو يعيد تعيين قاعدة البيانات.
