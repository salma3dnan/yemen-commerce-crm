# Deployment readiness gate

MASTER PROMPT 04 requires a real public deployment under a zero-new-cost constraint, safe database persistence/backups, verified production URLs, and a private source repository.

## Current verified state

- Local production builds and isolated-database browser tests are the deployment candidates; no cloud services were created.
- GitHub identity is verified through the connected GitHub session as `salma3dnan`. The `gh` CLI token in this environment is invalid, and `salma3dnan/yemen-commerce-crm` is not currently discoverable. No repository creation/push capability is exposed by the connected GitHub tool.
- Render documents its free Postgres as expiring after 30 days and without backups, and explicitly says free instances are not for production. It is therefore not a valid zero-cost production database for this commerce workload. [Render free deployment limits](https://render.com/docs/free)
- No provider account, production database credentials, sending domain, or existing service quota has been authenticated here. No billing method or paid resource may be added.

## Gate

Do not call a local build a deployment. Production release remains blocked until a free provider combination with durable database backups and the required access is actually verified, the private repository exists and CI passes, and public URLs can be tested. No DNS, payment, or provider dashboard changes are authorized by credentials in this workspace.
