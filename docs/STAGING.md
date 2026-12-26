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
The API image also includes the standalone studio and festival renderer. Run the
public entry inside the container for a loopback smoke check. The staging web
proxy serves the workspace and API.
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

### Container build inputs

Docker copies all workspace manifests, including `packages/public-site`, before
the frozen dependency install. The build context excludes local review artifacts,
the host pnpm store and private music, along with the environment files and image
uploads. The API image generates Prisma and compiles the public renderer during
the build.

On 2026-12-03, the original Linux build discovered `@dance/public-site` after
copying the source and ran a second workspace install. The updated build
detected all six workspace projects at the frozen install. On this workstation
the transferred context fell from about 218 MB to 16 MB.

A fresh Compose project applied all 49 migrations and served the built workspace
and proxied API on loopback. The API rejected a guest profile request. The
standalone studio listener ran inside the production API image as the non-root
user. It rendered a synthetic publication in ET, EN and RU, returned its compiled
stylesheet, excluded a newer draft and returned 404 for the private profile
route. It rejected a mismatched host with HTTP 421. The checked image excluded
local review artifacts, the host pnpm store, private music and environment files.
The disposable Compose project was removed. Hosted ingress and the authenticated
deployment rehearsal remain open.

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

For the studio identity rollout, run the [read-only studio preflight](TESTING_REFERENCE.md#studio-identity-preflight)
against that same verified target. Resolve relationship findings before rehearsing
the replacement keys and [matching application revision](TESTING_REFERENCE.md#application-cutover-checks)
on the restored fixture.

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

## Studio website recovery runbook

WEB-STUDIO recovery pairs a PostgreSQL backup with the upload snapshot from the
same write pause. PostgreSQL holds the published revision, draft, media references
and approval state. The configured upload root holds the image bytes. Record the
application revision, database version, backup time, resolved database and storage
identities and checksums for both artifacts. Keep the artifacts together in
restricted, encrypted storage. Keep credentials and the email queue encryption
key in the secret manager.

### Capture and restore

1. Prepare a synthetic source with a published studio page in ET, EN and RU, an
   approved raster linked on the page and a newer unpublished draft. Record the
   published and draft revision IDs and the SHA-256 of the bytes served at the
   public asset URL. Use only disposable source and destination environments for
   local rehearsal.
2. Verify the source database and upload root against the intended environment.
   Pause all API writers and background workers before capture. With PostgreSQL
   client tools matching the source major version, set `PGHOST`, `PGPORT`, `PGUSER`
   and `PGDATABASE` for the verified source. Use the approved credential source
   for that connection. Run `pg_dump --format=custom --file=studio.dump`. Archive
   the contents of the configured upload root, preserving paths relative to that
   root. Compute and record the SHA-256 of the dump and archive before moving the pair.
3. Use a separate, empty PostgreSQL database and empty upload root for the restore.
   Set the connection variables for that destination, then check the resolved
   database and both checksums before restoring. Run the following command with
   `verified_destination` replaced by the verified database name.

   ```text
   pg_restore --dbname=verified_destination --exit-on-error --single-transaction --no-owner --no-privileges studio.dump
   ```

   Extract the uploads at the destination root and grant the application identity
   the required database and file access. Keep public ingress and outbound jobs
   paused during verification.
4. Start the matching application revision on the isolated target. For a local
   standalone studio listener, use `pnpm --filter api start:public` with
   `PUBLIC_SURFACE=studio`, `PUBLIC_PORT`, `PUBLIC_STUDIO_ORIGIN` and
   `PUBLIC_FESTIVAL_ORIGIN`. Verify database health and the complete migration
   history. Open the public studio page in ET, EN and RU, confirm the published
   content, and verify GET and HEAD for the linked asset. Compare the returned
   bytes with the original SHA-256. Confirm the newer draft stays out of the
   public output and the public listener rejects private API routes. Through the
   CMS, verify the published pointer and saved draft separately.

### Incident recovery and retention

For a failed deployment or data loss, pause affected writers and jobs, keep ingress
restricted and record the failure and last known good backup pair. Preserve the
failed environment for investigation. Use the same restore verification before
any promotion. Review changes made since the backup, especially withdrawals,
revoked media rights and access changes. Reapply required changes or keep affected
content and workflows offline until resolved. If the restored database has queued
mail, reconcile queued items with provider delivery records and enforce the queue
lifetime before restarting the worker. The standalone public listener can verify
public reads while the API and its workers are stopped. Record the actual recovery
time, the time covered by the backup and the accepted data loss before reopening ingress.

On the intended hosted target, the release owner must record the backup cadence,
retention and expiry, recovery time and data-loss targets, who can restore a pair,
and how failed backups and restore checks are detected. Repeat the rehearsal with
that target's storage, database roles and secret management before WEB-STUDIO release.

### Local rehearsal on 2026-12-03

The base was `6997a53` plus the listener startup fix. Two fresh, loopback-only
PostgreSQL 16 Alpine containers used synthetic content and independent upload
roots. Capture produced a custom PostgreSQL dump and a tar archive of the upload
root in 0.86 seconds. With the source stopped, the artifacts restored to the
empty destination and passed verification in 15.61 seconds after provisioning.
The restored database recorded all 49 migrations, the exact published pointer and
the newer draft. The standalone studio site served the published page in ET, EN
and RU, excluded the draft and private auth route, and returned the original
image bytes on GET, confirmed by SHA-256, with a successful HEAD. Authenticated
CMS readback verified both revision IDs. The source and restore containers,
volumes and backup files were removed. These timings describe the small synthetic
fixture.

The first attempt exposed a public startup error. The public and cohost launchers
both passed the listener port into strict renderer configuration. Both now pass
the port to the listener and the validated site settings to the renderer.
The public startup regression failed before the fix and passed afterward. The
standalone cohost also served the workspace entry and rejected unauthenticated
profile access. Hosted storage and recovery evidence remain open.

The full disposable PostgreSQL baseline, workspace tests, build, typecheck, lint
and Prisma generation, validation and format checks passed. The documentation
checker passed with the existing ignored `.hallmark` scratch files excluded.
