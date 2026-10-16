# Free public demo deployment runbook

This is a preparation guide for a synthetic portfolio demo. It is not a production reliability plan. Do not enter real customer data, enable real payment processing, or promise uptime on the free tiers described here.

## Candidate architecture

- **Next.js storefront and NestJS API:** two Render Free web services from the private GitHub repository. Both can run Node.js. Free services sleep after 15 minutes idle and can take about a minute to wake; the workspace shares 750 free instance hours/month, and free services cannot scale horizontally. Render explicitly excludes production use on its Free plan.
- **PostgreSQL:** Neon Free, connected over TLS. Current allowance is 100 CU-hours and 1 GB storage per project/month. Compute scales to zero after five idle minutes; restore history is six hours and capped at 1 GB of changes. Capacity exhaustion suspends compute until the next monthly window. Use synthetic data only.
- **Email:** Resend remains disabled until a verified sender domain and server-side API key are supplied. The outbox stores disabled notifications; it does not send.

References: [Render Free limits](https://render.com/docs/free), [Neon Free quotas](https://github.com/neondatabase/website/blob/main/content/faqs/free-plan-limits-and-quotas.md), [Neon scale-to-zero](https://neon.com/docs/introduction/scale-to-zero).

## Service configuration

Create the services only after GitHub repository access and provider account quotas are confirmed. Select the Free plan explicitly and do not add a card or paid add-on.

**API service**

- Repository: `salma3dnan/yemen-commerce-crm`; root: repository root.
- Build command: `npm ci && npm run api:build`.
- Start command: `npm run api:start`.
- Health check: `/api/v1/health`.
- Set `NODE_ENV=production`, `API_PORT=10000`, `DATABASE_URL` to the Neon pooled TLS connection string, and `WEB_ORIGIN` to the deployed frontend's exact HTTPS origin.
- Do not set `ENABLE_ADMIN_API_KEY`; production API-key bypass is disabled by default.

**Frontend service**

- Repository: same private repository; root: repository root.
- Build command: `npm ci && npm run build`.
- Start command: `npm start`.
- Set `NEXT_PUBLIC_API_URL` to the API's HTTPS origin plus `/api/v1` at build time.
- Render assigns the public HTTPS host after service creation. Set the corresponding origin values and redeploy after both hosts are known.

**Database preparation**

1. Create a Neon Free project in an appropriate region and keep its connection string in the provider secret manager only.
2. From a trusted terminal, run the additive migrations against that Neon database: `npm run db:migrate` with `DATABASE_URL` set only in the process environment. Confirm the migration version table before seeding.
3. For a portfolio preview only, run the idempotent synthetic seed. Never run the seed against customer data.
4. Register the intended staff account, then grant its admin role through a one-time authenticated SQL transaction in the Neon console. Do not expose or enable the `ADMIN_API_KEY` bypass in production.
5. Verify the API health route, cookie `Secure` attribute, allowed CORS origin, a synthetic checkout, coupon redemption, and the admin role. Confirm no real payment or email provider is configured.

Do not claim that this setup has durable production backups: Neon Free's six-hour restore history is not a long-retention backup plan. If the demo needs retention beyond this window, stop and obtain an approved no-cost backup destination or explicitly accept the loss window before creating cloud data.

## Current blockers

The GitHub private repository and CI workflow now exist, but no Render or Neon account/session is connected to this workspace. No cloud database, service, secret, or public URL has been created. Provider setup and live verification remain unperformed.
