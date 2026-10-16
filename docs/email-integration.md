# Resend readiness

Checkout confirmation messages are recorded in `email_outbox` with status `disabled`. The application intentionally performs no Resend API request and never sends customer email until the owner supplies a verified sending domain, API key, and explicit opt-in configuration. This keeps synthetic order testing safe and avoids accidental email or charges.

When enabled later, use the HTTPS API with a server-only `RESEND_API_KEY`; never use SMTP or expose the key to Next.js. Restrict sending to the verified `RESEND_FROM` address and make the outbox worker retry idempotently, increment attempts, persist provider message IDs, and mark permanent errors as failed. Domain verification is a provider dashboard/DNS prerequisite and is not assumed complete by this repository.

No provider key, sender identity, verified domain, or live send was configured or tested in this task.
