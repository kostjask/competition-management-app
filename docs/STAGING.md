# Staging preparation and rollout

Current product targets (2026-11-16) are a new studio site at neposedo.ee, a Wix
festival replacement at fest.neposedo.ee and a shared workspace initially under
/app. These are not verified ownership/DNS or deployed application routes. Confirm
domain control and provider configuration before choosing staging/email hosts;
keep the existing festival Wix site live until verified, authorized cutover.
No cloud resource, DNS record, provider account or real email has been created.
The 2026-10-25 local rehearsal recorded http://127.0.0.1:8080 with production
fake mail, 26 applied migrations and healthy API/PostgreSQL; SPA/guest/mail-unavailable
smoke checks passed. This is dated evidence; current process/target state is
unverified. Independent generated secrets stay in ignored deploy/staging.env.
No application development database was changed.

The checked-in Docker setup is a **local staging rehearsal**, not a public release.
It builds Node 24 API and Vite assets, serves the SPA/API through one origin, runs
migrations as a one-shot dependency, and keeps PostgreSQL private. The only host
port is 127.0.0.1:8080. Persistent database/upload volumes are separate from the
development Compose project. Do not change that binding to a public interface.
Local invitation identity, image, transport and signup boundaries are implemented;
workflow/deployment/real-mail/human gates still block public release. Fake production
mail refuses requests; it never claims delivery.

## Rehearse locally

1. Copy deploy/staging.env.example to ignored deploy/staging.env without replacing
   any existing environment. Generate three independent 32-byte hexadecimal
   secrets locally and place them directly in the file. Never paste them into
   chat/logs. This creates a new empty database; it does not import development data.
2. From the root, run:

   ```text
   docker compose --env-file deploy/staging.env -f docker/docker-compose.staging.yml build
   docker compose --env-file deploy/staging.env -f docker/docker-compose.staging.yml up -d --wait
   ```

3. Browser cookie sessions now require HTTPS for production Secure cookies. The
   existing loopback HTTP rehearsal remains guest/health evidence only; do not
   weaken cookie flags to claim an authenticated rollout. Apply all migrations for
   the selected revision and deploy API/shared contracts/browser together.
   Set STAGING_CORS_ORIGIN to the exact browser origin used for the rehearsal
   (http://localhost:8080 and http://127.0.0.1:8080 are the explicit local defaults).
   Production now refuses wildcard CORS.
   Check http://127.0.0.1:8080/health and the app. The demonstration seed is
   intentionally unavailable in production. Do not copy seed passwords/users to
   staging. Controlled administrator provisioning remains an operational task;
   roleless account creation alone grants no administration.
4. Stop with `docker compose --env-file deploy/staging.env -f docker/docker-compose.staging.yml down`.
   Keep the volumes. Never add --volumes against retained environments casually.

## Health and operational logs

Probe `GET /health` at the API and at each public listener. With a reachable
database the response is HTTP 200 with `{"status":"ok"}`. An unavailable or
slow database produces `{"status":"error"}` with HTTP 500 on the API and 503
on the public listeners. The probe waits up to three seconds. Concurrent probes
share the database query, including during an outage. These checks cover database
connectivity. Migration parity, a known public asset read and real email delivery
have their own rollout checks.

For a failed interaction, locate the `X-Request-ID` response header. Find the
matching `http_request` JSON line by `requestId`. Records include UTC `timestamp`,
`level`, `surface`, `group`, `method`, `outcome`, `statusCode` and `durationMs`.
Recognized failures add a fixed `failure` code. A client disconnect is recorded as
`aborted`. If response headers were never sent, its status code is null. A server
error that interrupts a response is recorded at error severity.

Keep `LOG_LEVEL=info` when collecting request volumes, latency by surface or
route group, and 5xx rates. Use `failure` to distinguish database probe failures,
public read failures and unhandled application errors. Check `runtime_failure`
and `email_retry_scheduled` events when investigating cleanup or mail. Those
signals describe worker operation and retries. Provider acknowledgement and
inbox delivery have separate verification.

Application logs use fixed request groups such as `content`, `public-site` and
`auth`. They omit request paths and query strings, network addresses, request or
response payloads, headers and exception details. Review hosted ingress logs and
retention before enabling collection with real data. Local rehearsal uses
synthetic data. Hosted collection and alerts remain P9-OBSERVABILITY work.

Local verification on 2026-12-02 passed six focused observability tests, the
recovery and upload regressions, workspace tests, typecheck, lint, build and
Prisma checks. The disposable content baseline passed and verified a correlated
database health response on the API and both public listeners. Main matched
`origin/main` at `4ff1101`, with no open PRs targeting main.

## Provision protected hosted staging

Choose a hosting account, region, budget and owner before creating paid resources.
Prefer a managed application/PostgreSQL service for a novice operator; the Docker
images are also deployable to a private Linux host behind a TLS/access gateway.
Use synthetic accounts only until privacy/backup review. Configure an access
gateway or private tunnel before ingress, independent staging secrets, database
backups and upload persistence. Do not expose PostgreSQL or trust arbitrary proxy
headers. P9-DEPLOY owns the provider-specific deployment and rollback rehearsal.

For real email, create the Resend account, verify a controlled sending subdomain
using its supplied DNS records, configure EMAIL_FROM and a restricted API key in
the hosting secret manager, and disable link/open tracking for identity messages.
Set STAGING_EMAIL_PROVIDER=resend, HTTPS STAGING_WEB_ORIGIN and the queue key.
Set STAGING_CORS_ORIGIN to the hosted HTTPS browser origin. Keep proxy trust false
until the ingress topology and shared limits are reviewed; local rehearsal clients
share the ingress socket-IP bucket. API headers do not configure SPA-host headers.
No credentials belong in Git. Verify ET/EN/RU verification, resend, invite and
reset messages using controlled recipients. Confirm provider acceptance separately
from inbox receipt, expiry/replay, delivery retries and no secret-bearing logs.
Invitation/reset UI is delivered locally; template tests do not prove hosted
end-to-end delivery or access. Record revision, environment, timestamps and safe outcomes.

## Scope audit, backups and rollout gates

Before a retained target's first migration, identify the host/database/schema
without revealing credentials. Run scripts/audit-scope-integrity.sql and
scripts/audit-email-identity.sql through authorized access; review provenance of
global/scoped roles and unclassified historical invitations. Resolve ambiguities
explicitly. Never infer global authority, merge accounts or delete history.

Take a database backup and upload snapshot, and rehearse restoring them into an
isolated target. Restore the queue key through secret management; queue retries
must remain inside their 23-hour lifetime. Stop writers/workers before coordinated
migration, deploy the matching API/web revision, check migration parity and health,
then permitted/denied scope workflows. Roll back application code only if its
schema compatibility is established; otherwise restore the reviewed backup under
stopped writers. Additive migrations are not automatically safe for older clients
after response contracts or token/session policies change.

P2-SCOPE-DEPLOY, real staging mail and P9 deploy/restore evidence remain open until
the intended target exists and these actions actually pass. Local fixture success
does not close them.
