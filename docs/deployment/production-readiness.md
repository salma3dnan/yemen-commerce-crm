# Deployment readiness gate

MASTER PROMPT 04 requires a real public deployment under a zero-new-cost constraint, safe database persistence/backups, verified production URLs, and a private source repository.

## Current verified state (2026-10-17)

- NestJS and Next.js production builds pass after the latest code changes.
- All six Playwright tests pass on the separate local test PostgreSQL database. This includes categories, checkout coupon math and redemption limits, SQL-based reports, CRM follow-up activities, opportunity assignment/updates, customer order ownership, concurrent stock protection, and database-backed login throttling.
- Migration `003_categories_coupons_reporting` is applied to the isolated test database; no production/local commerce database migration was run in this verification.
- Git is initialized; credential-pattern scan found no high-confidence keys in Git-included files. `.env` and `.env.*` are ignored except `.env.example`. A local initial commit was created after verification.
- The authenticated GitHub integration reports `salma3dnan` (user ID 209233319). The `gh` CLI token is invalid. Lookup of `salma3dnan/yemen-commerce-crm` returns 404, and the connected integration does not expose a repository-creation operation. No remote was configured or push performed.
- Render Free supports Node web services but explicitly says not to use free instances for production. They sleep after 15 minutes idle, restart cold in about a minute, have ephemeral app filesystems, cannot scale past one instance, and share 750 workspace hours. Render Free Postgres expires after 30 days and has no backups. It is not selected for durable commerce data. [Render Free limits](https://render.com/docs/free)
- Neon Free is a more suitable PostgreSQL option for a public *demo*: its current limits are 100 CU-hours/project/month, 1 GB storage/project, 5 GB transfer, and fixed scale-to-zero after five idle minutes; it includes six hours of restore history capped at 1 GB of changes. Database data remains stored when compute is suspended, but the free tier is not an always-on or long-retention backup arrangement. [Neon Free quotas](https://github.com/neondatabase/website/blob/main/content/faqs/free-plan-limits-and-quotas.md), [Neon scale-to-zero](https://neon.com/docs/introduction/scale-to-zero)
- Vercel Hobby is not recommended for this commerce portfolio if it is used commercially: its current terms limit Hobby use to personal or non-commercial use. [Vercel Terms](https://vercel.com/legal/terms)
- Supabase Free is another Postgres-compatible option with a 500 MB database allowance, but it may pause low-activity projects after seven days and Free backups are not downloadable. [Supabase pause policy](https://supabase.com/docs/guides/platform/free-project-pausing), [production checklist](https://supabase.com/docs/guides/deployment/going-into-prod)
- No cloud resources, billing method, sending domain, or production credentials were configured.

## Zero-cost demo architecture recommendation

For a synthetic portfolio demo only, deploy the Next.js and NestJS Node services as separate Render Free web services and use Neon Free for PostgreSQL. This avoids the 30-day Render database expiry while keeping the existing NestJS/PostgreSQL architecture. The Render services sleep, their 750 included workspace hours are shared, Neon compute has a monthly cap and short recovery history, and the combination has no production uptime/backups guarantee. Do not store real customer data or enable real payments on this arrangement. Vercel Hobby is excluded when the use is commercial.

## Gate and next step

Do not call a local build a deployment. The source is ready for a private GitHub repository and CI, but creating `salma3dnan/yemen-commerce-crm` is blocked by missing repository-creation capability and invalid local `gh` authentication. The exact next deployment step is for the authenticated owner to create that repository as **Private**, then reauthenticate `gh` (or enable a supported repository-create integration); afterwards connect the two Render services and provision Neon Free with secrets set in provider dashboards. Only publish synthetic data and clearly label the site a demo. Re-evaluate the zero-cost constraint before any production use that needs durable backups or always-on services.
