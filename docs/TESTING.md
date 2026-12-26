# Validation and continuous integration

The 2026-11-13 branch reconciliation uses the integrated main suites plus explicit
notification-retry checks. `tests/browser/applications.spec.ts` covers independent
retry feedback, pending/error states, retained review/profile drafts and
lost-response/session recovery in ET/EN/RU. `scripts/check-review-email.cjs`,
invoked by the foundation baseline, checks recipient bindings, partial acceptance,
rollback, serializable retry races and unchanged decision state. The privileged
operation inventory has 27 competition operations, including scoring preview, music and checkpoint configuration
reads/writes. Image boundary/setup browser checks
also verify event revision increments and authoritative readback before later
configuration saves. Full workspace, browser, baseline and migration checks retain
their normal gates. [Merge evidence](APPLICATION_REVIEW_VALIDATION.md#merge-reconciliation-2026-11-13).

Run commands from the repository root with Node 24 and the pnpm version pinned
in package.json. On Windows PowerShell, use pnpm.cmd in place of pnpm.

## Workspace checks

For a step-by-step manual rehearsal of the delivered user flows, use the
[base app checklist](MANUAL_TEST_CHECKLIST.md).

```text
pnpm install --frozen-lockfile
pnpm db:generate
pnpm db:validate
pnpm exec prisma format --check --schema apps/api/prisma/schema.prisma
pnpm build
pnpm typecheck
pnpm lint
pnpm test
git diff --check
```

Prisma configuration needs DATABASE_URL even for checks that do not connect.
For those checks, an explicit placeholder such as
postgresql://unused:unused@127.0.0.1:1/unused is sufficient. Do not replace an
existing application environment file. Build/typecheck cover the five workspace
packages and the API seed. Lint currently covers web only. The API uses Node's
built-in test runner against the compiled application; pnpm test builds its
dependencies first. The web test script uses the existing tsx runner for Node tests and static React
component rendering. Playwright Chromium checks delivered foundation, session,
auth/onboarding/invitation, account-language and staff slices with synthetic data;
remaining application/domain journeys extend P9-BROWSER.

Turbo may reuse unchanged local results. To run fresh HTTP tests after building,
use pnpm --filter api test. In CI each job begins with a fresh checkout and
frozen installation; setup-node restores the pnpm store keyed by pnpm-lock.yaml.
It does not restore node_modules, build outputs or a Turbo cache. See the
[official caching guidance](https://github.com/actions/setup-node/blob/main/docs/advanced-usage.md#caching-packages-data).

## Fast development loop

The Dance Express organizer dashboard uses `event-setup.spec.ts` for edition
selection and clearing, unconfirmed-save reload, stage actions and retained
event links. Filter the browser spec by `Dance Express` during development.
`routes.test.cjs` covers authorization and revision handling. The disposable
content baseline covers the real selection API, same-festival foreign key,
unpublished editions, auditing and the relink guard. `test-migrations.ps1` also
checks that existing edition links survive and start with no workspace selection.
For the Dance Express public homepage, filter `content.spec.ts` and
`public-pages.spec.ts` by `Dance Express` during development. The browser checks
cover the director control, recovery, anonymous locale routing and the
between-editions page. The disposable content baseline verifies selection,
public handoff, stable archives and withdrawal against PostgreSQL.
`test-migrations.ps1` verifies that the homepage migration preserves an
existing workspace selection.
Studio and staff landings use `applications.spec.ts`, `judge.spec.ts`,
`moderator.spec.ts` and `shell-session.spec.ts`. Include `entries.spec.ts` when
checking the handoff from application history to the entry editor. Filter by
`Dance Express` for current edition retries, both approval checks, ET/EN/RU
keyboard entry access and links back to assigned staff work. Filter
`applications.spec.ts` by `synthetic signup` for the shared signup, review,
entry creation and reopening journey. Both drafts share one studio music
response. Check that the second draft excludes the first track and the
title search survives closing Music and the editor. The test also simulates
a 403 for another studio and checks that no editor appears. Filter
`music.spec.ts` by `stale track ID` to check a conflicting link when both
entries have tracks. API authorization needs its own database
evidence. The content baseline verifies
exact staff records, session assignments and access removal against PostgreSQL.

P7-CALCULATE and private S16 finalization use `results.spec.ts` for localized
rank/tie/zero rendering, URL group and history filters, keyboard confirmation,
scope, stale source, lost receipts and restored sessions. Start with
`pnpm test:focus browser results.spec.ts` and `pnpm test:entry-foundations`.
`check-scoring.cjs` covers grouped golden fixtures, persisted frozen inputs,
withdrawal/disqualification, replay/conflict, atomic finalization and rollback.
Migration 48 joins the fresh/upgrade catalog suite. Run the full local gates
before handoff. Venue, public results and human review have their own acceptance.

P6-MODERATOR/S14 uses `moderator.spec.ts` for ET/EN/RU at 320–1920px,
keyboard and touch target checks, URL-selected sessions, reasoned exceptions,
double activation, dropped responses, competing changes, session restoration,
revoked access and print handoff. Run `pnpm test:focus browser moderator.spec.ts`
while editing. Recheck `judge.spec.ts` when changing the shared live connection
and `event-setup.spec.ts` when changing confirmed LIVE entry. The
`check-scoring.cjs` PostgreSQL suite covers assigned-session privacy, unavailable
judges, actor/session-bound acknowledgements and reasoned corrections.
Run `pnpm test:entry-foundations` before the full local gates. Venue latency,
manual continuation approval and human language/assistive checks follow the
[venue runbook](LIVE_REHEARSAL.md). Both browser specs cover localized interruption
guidance at 320–1920px. The moderator spec holds a reconnect read to verify that
guidance persists and writes remain disabled until the read completes, and
checks guidance and print removal after denied access.
S14 and S15 also exercise an interrupted write followed by confirmed access
removal and restoration. Both resume from the authorized read with the old
command cleared. Same-account session recovery keeps its separate coverage.

P6-JUDGE/S15 and the judge portion of P6-RECOVERY use `judge.spec.ts` for the
localized touch/keyboard workflow, score precision and zero, draft/submission
acknowledgement, exact retry after a lost response, offline queue changes,
same-account session recovery, corrections and denied reads. Run
`pnpm test:focus browser judge.spec.ts` first. `check-scoring.cjs` also verifies
the own-sheet/receipt HTTP projection against PostgreSQL, including a dual-role
account, revoked authority and foreign receipt IDs. Use `pnpm test:entry-foundations`
while editing, then run the full workspace, browser and database gates.
Judge/moderator venue rehearsal and approval of a manual fallback remain separate.

P6-SCORING-MODEL/P6-TEMPLATES use `scoring.test.cjs` for exact arithmetic, range,
step, precision, weights, zero/missing and tie/return-path fixtures, and
`scoring.spec.ts` for ET/EN/RU rubric/panel setup and retained recovery at
320/390/768/1440/1920px. `check-scoring.cjs`, invoked by entry-foundation and full
baselines, checks real PostgreSQL/API preview sources, event/assignment scope,
draft/submission/reopen, deductions, private calculations, retries/races,
offboarding, immutable history, audit rollback and live completion/override gates.
Migration 47 joins fresh/upgrade/catalog parity; legacy Float scores remain
unchanged. Start with `pnpm test:focus api scoring.test.cjs`,
`pnpm test:focus browser scoring.spec.ts` and `pnpm test:entry-foundations`;
then run applicable full gates. S14/S15 and venue/human/hosted release stay open.

P6-LIVE-MODEL/P6-SCHEDULE use `schedule.test.cjs` for strict commands and interval
boundaries, `schedule.spec.ts` for ET/EN/RU S13 keyboard/phone/desktop, two-tab
stale confirmation and retained operation/session/navigation recovery, and
`check-schedule.cjs` in entry-foundation and full baselines. The latter validates
real HTTP/PostgreSQL eligibility, preview
source binding, atomic cross-session moves, races, immutable history, removed/
replaced moderators, audit rollback and lifecycle gates in its random database.
Migration 46 is covered by fresh/upgrade/catalog parity. Start with
`pnpm test:focus api schedule.test.cjs`, `pnpm test:focus browser schedule.spec.ts`
and `pnpm test:entry-foundations`, then run full workspace/browser/baseline gates.
Scoring/live rehearsal and human release evidence remain separate.

P5-SUBMISSION/S12 adds `submission.test.tsx` for strict review fingerprints and
typed recovery destinations, and representative submission cases in
`entries.spec.ts`. The existing `performances.spec.ts` owns shared organizer
checkpoint review. `check-entry-workflow.cjs` covers stale-policy fingerprints,
current-scope submission availability, retired/empty/duplicate correction targets,
terminal-event grants and current-access receipt replay in the disposable baseline.
Run `pnpm test:entry-foundations` while editing, then the full workspace/baseline
gates. The final targeted browser command is
`node node_modules/@playwright/test/cli.js test entries.spec.ts performances.spec.ts --grep "submission|checkpoint|reopens"`;
the full browser gate remains `pnpm test:browser`.
[Submission evidence](SUBMISSION_VALIDATION.md) separates actual results and limits.

P5-APPLICATION-ESTIMATES and P3-MUSIC-MODEL use the focused
`application-estimates.test.tsx` / `music-model.test.tsx` web contracts and
`applications.spec.ts` browser suite. The registration and full baselines invoke
`check-application-estimates.cjs` and `check-music-model.cjs` in their own disposable
database. The migration suite compares their additive tables, composite keys,
CHECKs and immutable-history triggers on fresh and existing-data schemas.
Model tests do not substitute for P8-MEDIA real file/provider/access tests.
[Dated evidence](APPLICATION_ESTIMATES_MUSIC_VALIDATION.md).

P8-MEDIA/P5-MUSIC add `music-audio.test.cjs` (bounded content parsers),
`music-storage.test.cjs` (private provider startup), `music.spec.ts` (ET/EN/RU
preparation/upload/confirmation, failed replacement, cancellation, session and
organizer recovery), and `check-music-delivery.cjs` in registration/full baselines.
The baseline owns a random `.private-music/dance_baseline_*` root and removes only
that verified root. It uses real multipart/private byte ranges and PostgreSQL
scope/replay/concurrency/audit/cleanup checks. Migration 45 is included in fresh/
upgrade/catalog parity. [Music evidence](MUSIC_DELIVERY_VALIDATION.md).

During editing, run the affected test file first. These commands build only its
runtime dependencies through Turbo, then always execute the selected test:

```text
pnpm test:focus web event-setup.test.tsx
pnpm test:focus api routes.test.cjs
pnpm test:focus browser event-setup.spec.ts
pnpm test:event-setup
pnpm test:registration
pnpm test:entry-foundations
```

Use a basename from the selected test directory; unknown files, path traversal
and extra arguments fail before a build. Prisma generation is still required
after schema/client changes. The browser command requires installed Chromium.
Focused database commands build the API and use the same random disposable
Compose database as the full baseline. Browser setup forces fresh dependency
optimization so rebuilt shared contracts cannot reuse an older DTO bundle; change
contracts between browser runs, not while a run is active. Focused database checks
deploy all migrations and seed once,
but omit seed rerun/production-refusal/redeployment and unrelated upgrade checks.
Those assertions remain mandatory in the full baseline. Registration mode also
runs event setup; event-setup mode runs only that workflow after common smoke checks.
Both modes retain the full suite's initial fixture state and finally cleanup.
The entry-foundations mode runs dancer/performance/draft HTTP/PostgreSQL checks after
the same migration/seed/authentication smoke setup, with identical random-database
ownership and cleanup. It skips unrelated upgrade/registration checks; the full
baseline remains mandatory. Use it first after a dancer/history failure.

Once the change is stable, run the applicable workspace checks and full browser/
database/migration gates required by the task before handoff. Focused success is
never evidence that a full gate passed. After a failure, rerun the failing suite
first; repeat broader checks only for subsequent changes or unresolved concerns.
Documentation-only changes retain their separate checks below.

The baseline prints `TIME` lines for migrations/seed commands, every child suite
(also on failure), and the total including normal cleanup. Playwright's list
reporter provides individual test durations and total time. To compare browser
worker counts on the same machine, run the same file sequentially, for example:

```text
pnpm exec playwright test tests/browser/event-setup.spec.ts --workers=2
pnpm exec playwright test tests/browser/event-setup.spec.ts --workers=4
```

Keep the default two workers until repeated measurements show a reliable benefit
without failures. Browser invocations must run sequentially because they own port
4177 and the output directory. See the [baseline fixture dependencies](#baseline-fixture-dependencies)
before changing database suite order or concurrency.
Hosted Turbo caching remains pending the matched CI timing pair and a verified
build artifact restore. The [input audit](#turbo-cache-input-audit-2026-12-04)
records the current environment and generated-client behavior.
`pnpm test:tooling` checks focused-runner selection and rejection behavior and is
included in `pnpm test`.

## Test runner validation (2026-11-10)

This tooling change preserves pre-existing application/UI edits. No application
database was migrated or reset; database checks use runner-created random
`dance_baseline_*` databases in the checked-in Compose PostgreSQL fixture.

Completed checks:

- `pnpm test:tooling`: three focused-runner selection/rejection tests passed.
- `pnpm test:focus web event-setup.test.tsx`: three tests passed; dependency
  builds were local Turbo hits (121ms reported by Turbo).
- `pnpm test:focus api routes.test.cjs`: 73 tests passed (6.84s test-runner time);
  dependency builds were local Turbo hits (134ms reported by Turbo).
- `pnpm test:focus browser event-setup.spec.ts`: all 27 Chromium tests passed
  in 2.0 minutes with the existing two workers.
- `pnpm test:event-setup`: passed; baseline total including cleanup was 23.13s.
- `pnpm test:registration`: passed; baseline total including cleanup was 23.99s.
- `pnpm test:baseline`: the full upgrade/seed/HTTP/database suite passed;
  baseline total including cleanup was 154.11s. All pre-existing full-suite
  assertions and child suites remain in their original order.
- `pnpm build`, `pnpm test`, `pnpm typecheck`, `pnpm lint`: passed. Workspace
  results were local Turbo cache hits; the root tooling/localization checks and
  browser TypeScript check ran outside that cache.
- `pnpm db:generate`, `pnpm db:validate` and
  `pnpm exec prisma format --check --schema apps/api/prisma/schema.prisma`:
  passed with an explicit nonconnecting placeholder URL.
- Node syntax checks for the baseline, focused runner and runner tests passed.
- Official actionlint release (downloaded to a temporary directory and checked
  against its published SHA-256 checksum): CI workflow validation passed.
- `node --check scripts/check-docs.cjs`, `node scripts/check-docs.cjs` and
  `git diff --check`: passed after documentation and final diff review.

Timings are observations from this workstation, with
other validation work running, rather than a controlled before/after benchmark.
Hosted cache behavior, repeated browser worker comparisons and isolated database
suite parallelism remain follow-up work under P9-TEST-SPEED. The next product
task remains P4-REVIEW.

## Turbo cache input audit (2026-12-04)

Turbo 2.11.10 inferred the shell's `VITE_*` variables, including `VITE_API_URL`.
Its default file inputs skipped ignored dotenv files and the root compiler
settings. `web#build` now hashes `.env` and `.env.*` for Vite's default and
custom modes. `api#test` hashes `apps/api/.env` because the public listener test
starts the dotenv-loading API entry point. The root `tsconfig.base.json` is a
global input because the API and shared packages extend it. Turbo's cache outputs
remain the declared `dist` directories and task logs. The default strict
environment mode still applies. [Turbo environment variables](https://turborepo.dev/docs/crafting-your-repository/using-environment-variables)
and [Vite environment modes](https://vite.dev/guide/env-and-mode) explain how the
shell and file inputs enter the build.

Turbo reports the checked-in Prisma schema and configuration as API task inputs.
The legacy `prisma-client-js` generator writes its client under `node_modules`,
outside the API build inputs and outputs. CI and Docker generate it after the
frozen install and before Turbo runs. Do the same locally after a clean install
or a schema change. `pnpm db:generate` can use a nonconnecting placeholder URL
when running outside the development environment. The local generated schema
matched the checked-in schema. [Prisma generate](https://www.prisma.io/docs/cli/v7/generate).

The tooling regression failed before the fix and passed afterward. A local
production-mode web build embedded the value from a synthetic
`.env.production.local`. Changing the value caused a cache miss and updated the
bundle. The repeat hit the cache and retained the updated bundle. Turbo reported
9.59 s, 6.37 s and 120 ms for those runs. Only the repeated build restored all
three tasks, so these timings describe this local check.
Workspace build, typecheck, lint and tests passed, along with Prisma generation,
validation and format checks.

The next CI measurement is a [cold and warm pair](#pnpm-store-timing) on the
same revision and runner configuration. If the timings justify a hosted pilot,
start with Linux/Node 24 build artifacts. Keep the frozen install and generation steps
ahead of cache restore, then compare clean build and restored outputs. API test
cache sharing needs environment-independent fixtures or a separate verified
cache scope. Browser, tooling and PostgreSQL test commands already run outside
Turbo.

## Development database and disposable data

User-confirmed baseline (2026-10-25): the current project development database
contains only disposable test data; no real user or production data needs
preservation. Development tasks may adjust the schema/model, reset/reseed this
database and replace fixtures to improve the project. Prefer a clean model over
legacy compatibility or data-conversion work needed only to retain these rows.
This is standing authorization within the selected task, not an instruction to
reset a database during every task or this documentation update.

Before a destructive operation, verify the resolved host/port/database/schema or
Compose project/service/volume identifies the intended disposable target. Inspect
connection details locally without printing passwords, URLs containing secrets or
private records. If the target cannot be established, resolve that uncertainty
before proceeding. The statement does not authorize deleting other databases,
environments, source changes or unrelated files.

Use new migrations by default. A migration applied only to confirmed disposable
environments may be replaced/reworked when unpublished and unused elsewhere;
reset/rebuild the target and regenerate Prisma/fixtures consistently. Do not infer
publication/deployment state from the local database containing test data. Keep
fresh-install/parity and applicable upgrade/rollback tests meaningful, and report
the reset/reseed and migration strategy in the handoff.

Roadmap references to preserving identity, credentials, history or ambiguous data
describe required domain behavior and safeguards for retained/non-disposable data;
they do not require retaining the current test rows or building unnecessary legacy
transition machinery. Use synthetic fixtures to test the required invariants.
Reassess and update this policy before real data or a non-disposable deployment is
introduced; production retention, backup/restore and deployment gates remain open.

## PostgreSQL checks

Start the repository's local PostgreSQL 16 service and build before testing:

```text
docker compose -f docker/docker-compose.yml up -d postgres
pnpm db:generate
pnpm build
pnpm test:baseline
```

Run the separate migration regression suite from PowerShell:

```powershell
./scripts/test-migrations.ps1
```

Windows PowerShell can also use
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/test-migrations.ps1.
PowerShell 7 (pwsh) runs the same script on Linux. The script selects pnpm.cmd on
Windows and pnpm elsewhere.

The [baseline runner](../scripts/test-baseline.cjs) uses only the checked-in
Compose fixture. It creates a random dance_baseline_* database, deploys/redeploys
migrations, verifies full-record seed idempotency/production refusal and runs its
compiled API on a temporary port. It stops that server and drops its database in
finally. Application database credentials/environment files are not used/reset.
The fixture raises login/general limits to 500/2000 per window for repeated hostile
operations; boundaries.test.cjs independently verifies low configured limits.

The runner composes resource and identity/scope/audit/onboarding/staff/registration
HTTP/PostgreSQL checks. Use its child-script list and the
[operation inventory](api-coverage.json) to locate a selected suite, rather than
loading every past report. SQL-only indexes/CHECKs/functions/triggers must retain
exact fresh/upgrade parity alongside Prisma columns/foreign keys. Synthetic
fixtures cover invalid-upgrade refusal, unchanged denied records, history,
concurrency, rollback, expiry/replay and current authorization. Specific dated
results are in the [evidence index](DEVELOPMENT_HISTORY.md#evidence-index).

### Baseline fixture dependencies

Each baseline invocation owns one disposable database, one primary API server
and two storage roots. The child checks share those resources unless they
explicitly create a narrower fixture. The primary API starts after the seed
and stays available through the HTTP checks.

| Checks | Fixture dependency |
| --- | --- |
| Scope upgrade, email upgrade, token upgrade and token constraints | Each scenario creates a random schema, sets `search_path` to it and drops it in `finally`. The checks replay fixed historical migrations. Their schemas are separate from the migrated `public` schema and from each other. |
| Migration catalog, seed preservation and HTTP smoke | The full-record snapshots bracket seed rerun, production refusal and migration redeploy. Keep that chain ahead of the suites that write to the seeded database. |
| CMS, public pages and content cleanup | CMS initializes the studio and festival documents. Public pages use those documents, and content cleanup requires the initialized studio document. These checks use the same content storage root. |
| Registration, event setup, entries, schedule and scoring | Unique records still share tables. Rollback checks install triggers on `AuditLog`, `ReviewNotice` and `StudioRepresentative`. Concurrent writers could trip another suite's trigger or wait on its DDL. |
| Staff, invitations and identity | Staff access snapshots entire tables, invitations compare the total audit count, and foundation updates pending mail rows across the fixture. The separate API processes still use the baseline database. |
| Music and operational images | The music check expires all upload rows and loads cleanup code with fixture-specific process environment values. Operational image checks stop the main API first because the main listener also runs background cleanup. |

The full baseline runs the four historical migration checks in separate
processes after migration deployment and before seeding. Each uses synchronous
Docker commands within its child process. The runner waits for every child to
exit before reporting failures and dropping the database. Focused runs skip the
historical checks. HTTP suites still run in sequence. Move a group to its own
database, API process and storage roots before running it alongside the other
HTTP suites. [PostgreSQL schema search paths](https://www.postgresql.org/docs/16/ddl-schemas.html#DDL-SCHEMAS-PATH).

On 2026-12-04 the four historical checks ran twice in each mode on the same
disposable PostgreSQL 16 target. Serial runs took 52.29 s and 60.98 s. Parallel
runs took 33.59 s and 32.84 s. Each run passed and removed all of its fixture
schemas. These timings cover just the historical checks and cleanup verification.
The integrated full baseline passed in 160.09 s. An injected token-upgrade
failure confirmed that the other three checks finished before cleanup ran.
The baseline skipped seeding, reported the failed check and dropped its database.

#### Content-only baseline timing 2026-12-10

Two sequential runs of `node scripts/test-baseline.cjs --content-only` passed
against the local PostgreSQL 16 Compose fixture. Each run created and cleaned
up its own database and storage roots. The API was built before timing.

| Trial | Migration | Seed | CMS, public pages and cleanup | Total with startup and cleanup |
| --- | ---: | ---: | ---: | ---: |
| 1 | 6.30 s | 4.96 s | 11.75 s | 27.14 s |
| 2 | 6.67 s | 4.84 s | 12.57 s | 28.18 s |

A separate invocation adds 15.39–15.61 s outside the three content checks
on this host. Keep HTTP suites in sequence while hosted timing is pending.
Assess any future split with a matched serial and split run on the intended
runner.

### Versioned studio profile checks 2026-12-10

The registration baseline exercises independent revisions, normalized operation
replay, changes to pending approval, current membership and exact authority,
cross-event deadlines and checkpoint locks, and archive with retained history.
It also verifies that a failed notice or audit write rolls back its command.
The migration check preserves a legacy organization notice on its original
application and compares fresh and upgraded catalogs.

The first Chromium run passed 183 of 195 cases across applications, entries,
entry recovery and the performance register. The final focused run passed 14
cases, including all 12 localized review cases that needed the studio notice
fixture, and profile recovery after a lost response. Workspace tests, typecheck,
lint, build and Prisma generation, validation and format checks passed.
The final full PostgreSQL baseline passed in 141.34 s, including the 30-operation
global administrator scope check and studio notice delivery. The profile command
regression covers one retry for a serialization failure at commit.

### Studio display-name checks

On 2026-12-04 the disposable development database contained one active studio
and no archived studios, exact active-name duplicate groups or trimmed,
case-folded active-name duplicate groups. The audit used read-only aggregate
counts. Migration 53 was exercised in separate disposable test databases.

`pnpm test:registration` checks shared names in one event and across events,
separate ownership, denied substitution, deterministic listing and operation
retries. Before migration 53 the same-event create returned 409. It returns 201
for a distinct studio after the migration. The full baseline also exercises
shared-name profile renames and verifies seed preservation after a demo studio
rename. Fresh/upgrade catalog parity checks removal of the unique index and
preservation of the retained studio and its relationships.

`applications.spec.ts` verifies name/location/reference search, exact selection,
confirmation and focus at 320 and 1440 px in ET/EN/RU. `performances.spec.ts`
checks that same-name labels still select and submit the exact studio ID. All 122
cases in the two Chromium specs passed. The full PostgreSQL baseline and
fresh/upgrade catalog checks passed. See
[ADR-034](adr/034-studio-display-names.md) for rollback implications.

### Studio identity preflight

Run the aggregate audit against the verified deployment before the reusable
studio schema change. For the disposable local Compose database, use PowerShell.

```powershell
Get-Content -Raw scripts/audit-studio-identity.sql |
  docker compose -f docker/docker-compose.yml exec -T postgres psql -X -v ON_ERROR_STOP=1 -U dance_user -d dance_comp
```

The audit reports active and archived studios, missing registrations, other-event
relationships, approval and review states, and owner mismatches. It emits counts
only. On 2026-12-04 the verified local database contained one active studio with
its expected pending registration and zero flagged relationships.

Migration 54 adds a pending application when a studio has no registration rows.
It also preserves archived studios and leaves other-event records available for
explicit review. The fresh/upgrade suite verifies stable IDs and exact retained
registration fields, including approval, lock and review values. Its fixture
covers two safe backfills, contradictory records, and UTC timestamps under a
Pacific/Kiritimati database session. The backfill assertion failed before the
migration and passed afterward. Recheck the intended deployment and approve
resolution of any flagged relationships before removing the legacy event key.

The focused music authority and registration checks verify that a contradictory
historical registration cannot grant studio workspace access or create a private
music track. The workspace returned 200 for the mismatched registration before
the guard. The owner and organizer now receive 404, and the check confirms zero
track writes for that registration.
The focused registration checks and full PostgreSQL baseline passed. Workspace
tests, typecheck, lint and Prisma checks passed.
The shared roster scenarios for the subsequent access migration are recorded in
[ADR-035](adr/035-shared-roster-locks.md).

The entry-foundations runner also exercises the registration access and
historical read slice. It creates a contradictory second registration in its
disposable fixture and verifies that the application review, entry context and
performance list deny access. It changes studio and dancer details after
capture and checks withdrawn rows, all terminal stages and both schedule
surfaces. A missing exact revision must disclose no current roster details,
and an organizer's title correction must preserve the participants.

The shared roster regression creates two registrations for the same studio.
It verifies that the local roster route rejects writes through another event's
early lock, deadline and scheduled or live freeze. A grant in each applicable
event permits the edit and advances both enabled FINAL checkpoints. A failure
updating either checkpoint rolls back the roster and operation receipt. The
fixture also checks retry after relocking, revoked membership, terminal history
and event-local dancer selection.

On 2026-12-05, the local aggregate preflight reported zero legacy relationship
mismatches, including `studio_invitations_missing_registration`. That count
tests the replacement invitation key against the exact registration pair.

On 2026-12-10, the verified local Compose database (`dance_comp`, `public`,
PostgreSQL 16, 48 applied migrations) had one active studio with its expected
pending registration, zero studio-scoped invitations and zero relationship
findings. The aggregate audit distinguishes the total number of studio-scoped
invitations, those with an exact registration and those missing it. Record the
intended deployment's host, database, schema and migration state alongside its
counts. The intended deployment audit remains open.

`scripts/test-migrations.ps1` runs the [studio key rehearsal](../scripts/test-studio-identity-keys.sql)
after fresh and upgrade catalog parity. In the migration 55 upgrade fixture,
the audit reports two studio-scoped invitations. Both satisfy the legacy key,
and one lacks the exact registration. The candidate refuses that same
invitation and rolls back its partial key change. After clearing the synthetic
blocker, the candidate validates the new keys and removes the event column in
the fixture. The retained-row comparison covers the old data, studio approval
and archive receipts, legacy and studio review notices, delivery bindings,
audit history and an entry receipt with an exact performance revision.
The fixture accepts a second-event entry and invitation for the shared studio,
rejects substitutions and verifies the original column, revision and invite
after rollback.

#### Application cutover checks

The current application runs against migration 55 with the legacy event
agreement. Before deploying a drop-column migration, verify the replacement
schema and its matching API/web revision together. Confirm both exact event
registrations and retained evidence through these paths.

| Area | Verification |
| --- | --- |
| Application and authority | Registration creation, decisions, notices, role reconciliation, entry context, performance and private music use the named registration. Deny a different studio or an unrelated event. Verify schedule and results evidence reads. |
| Studio profile and contact | List/read the studio by stable ID. Read event IDs from registration summaries. A profile save or archive reconciles affected roles and can replay its receipt. A member contact edit uses the agreed registration's window and stays scoped to that member. |
| Roster and images | The roster page and dancer photo API carry the selected event. The photo API requires the exact registration for reads and writes, including for global admins. Shared roster locks and studio logo stage checks include affected active registrations. Recheck this matrix with the replacement schema. |
| Invitations and startup | Retain legacy and staff invitation scope and verify the replacement exact pair for studio invitations. Build, seed and start the application against the replacement schema. |

Current dependencies include the exact-registration query's legacy equality,
the organizer's studio lookup, profile and contact authority, filtering of
registration summaries, image access and demo studio creation. The rehearsal tests
the SQL key replacement. The current build and full disposable API baseline
passed against migration 55. The baseline took 147.65 s. The coordinated release
still requires the intended target audit and end-to-end checks with the
replacement schema.

#### Event-scoped roster verification 2026-12-10

The roster lives under `/events/:eventId/studios/:studioId/dancers` in the API
and workspace. The entry and application pages pass their selected event,
including on sign-in return. The API requires the exact registration and
continues to enforce the legacy event agreement.

All 78 focused API tests and the disposable entry-foundations baseline passed.
The peer-event fixture verifies 404 for representative and administrator roster
requests even when the studio has a retained registration for the peer event.
It also verifies that the peer's lock protects the same roster from an edit
through its original event. All 196 Chromium cases passed across entries,
entry recovery, performance editing and applications.
The workspace tests and full disposable PostgreSQL baseline passed when run
in sequence, with the baseline taking 149.01 s. Typecheck, lint, build and Prisma
format, validation and generation passed.

#### Studio identity image verification 2026-12-11

The full disposable PostgreSQL baseline passed. Its image fixture rejects
cross-studio and cross-event dancer photo requests, requires one explicit event
ID and verifies that a retained peer registration cannot grant access before
cutover. It verifies a second active event's stage can lock logo writes while
members retain read access, and checks audit scope, in-flight permission loss,
atomic replacement and cleanup. All 78 focused API route tests and three web API
client tests passed.

#### Studio profile and contact verification 2026-12-11

The 79 API route tests and disposable registration baseline passed. The studio
profile exposes event IDs on its registration summaries. A member contact write
fails when the only retained registration is for another event. The tests also
cover the agreed registration's deadline for roleless applicants and the global
administrator's ability to correct an active member's contact.

All 17 focused Chromium cases passed in `applications.spec.ts`. They cover
S06/S08 in ET/EN/RU at 320–1440 px, field-level contact validation, profile save
recovery and returning through My applications.

The read-only preflight on the local Compose `dance_comp` database, public
schema, PostgreSQL 16.16, found one expected pending registration and zero
relationship mismatches. The intended deployment audit remains open.

For reproducible schema suitability and synthetic query-plan evidence, run
`node scripts/audit-schema-fixture.cjs` with the Compose PostgreSQL service running.
It creates a random schema in the checked-in dance_comp fixture database, applies
all migrations, loads synthetic data and prints only catalog/plan metadata, then
drops its own schema. It never reads application environment files or application
rows. This one-off audit is separate from normal CI baseline checks; it does not
establish production latency or deployment parity. Dated findings/results:
[schema audit](SCHEMA_SUITABILITY_AUDIT.md).
The migration suite creates a random dance_migrations_* database through the
checked-in Compose fixture and uses three random schemas within it. Starting
empty prevents an existing public schema from masking cross-schema catalog
lookups. The optional Database/DatabaseUser parameters select the maintenance
connection used to create/drop the fixture, not a database to reset. The suite checks
fresh and existing-data upgrades, status/default/data preservation, shared
studio names and exact schema parity, reports actual/expected catalog
differences on failure, and removes its database/temp SQL even after failure.
These commands fail if Docker/PostgreSQL is unavailable; there is no skip-success
path. They do not reset the application database or use its credentials.

### Migration CI correction (2026-11-14)

The hosted migration check failed because migration 39 selected AuditLog_action
from pg_constraint by name without restricting its table/schema. In the empty
CI fixture, the fresh/upgrade runs could read the already-updated expected schema
and duplicate PERFORMANCE_RESTORED in the constraint definition. An existing local
public schema masked the mismatch. An empty disposable database reproduced the
failure with actual/expected constraint details before the fix.

Forward migration 40 replaces the constraint with the explicit canonical action
allowlist, preserving published migration checksums and all audit rows. The
regression suite now always starts in an empty database and retains strict parity.
The application database is not migrated by these checks; apply pending migrations
through the normal deployment workflow. Hosted confirmation requires publication.

Validation on current main (0575ac7), with no open PR overlap and refreshed
origin/main matching HEAD before handoff:

- Before fix: the migration suite failed in a new empty disposable database with
  duplicate PERFORMANCE_RESTORED in the actual AuditLog_action definition.
- After fix: `pwsh -NoProfile -File scripts/test-migrations.ps1` and the documented
  Windows PowerShell invocation pass fresh/upgrade preservation and exact parity.
- `pnpm test:baseline` passes all PostgreSQL/API workflows, deployment/redeployment
  and seed preservation in 150.70s; all 40 migrations are exercised only in fixtures.
- `pnpm db:generate`, `pnpm db:validate`, `pnpm build`, `pnpm typecheck`,
  `pnpm lint` and `pnpm test` pass (3 tooling, 28 web and 121 API tests; unchanged
  Turbo tasks can use local cache).
- Direct `prisma format --check` flags the existing CRLF working copy. A temporary
  LF-only copy of the identical schema passes that check; formatting a separate
  copy produces no Git content diff. The source schema is unchanged.
- Documentation checks and `git diff --check` pass. Browser tests were not rerun
  for this SQL/test-runner change. No workflow YAML or dependencies were changed.

## GitHub Actions

[CI workflow](../.github/workflows/ci.yml) runs for pushes, pull requests and
manual workflow dispatch. It has read-only repository permissions, disables
persisted checkout credentials, and cancels superseded runs for the same ref.
It uses Node 24 and the repository-pinned pnpm version through the official
[setup-node](https://github.com/actions/setup-node) and
[pnpm action](https://github.com/pnpm/action-setup).

The two independent jobs are:

- **Workspace checks:** frozen installation, Prisma generation/validation/format
  check, build, typecheck, current lint, Node/localization tests, Playwright Chromium
  installation/browser tests and whitespace checking of
  the triggering commit (or PR merge against its first parent).
- **PostgreSQL migrations and workflows:** frozen installation, generation/build,
  PostgreSQL readiness, migration regression checks through pwsh, and the baseline
  HTTP/database suite. Missing database infrastructure or any failed command fails
  the job; no job or check uses continue-on-error.

The database job combines the regular Compose file with
[the CI override](../docker/docker-compose.ci.yml), which adds a bounded health
check and disables restarts. A unique COMPOSE_PROJECT_NAME scopes the run's
volume/network; calls inside both scripts inherit it. All data/credentials are
disposable fixtures. The runner scripts clean up their own fixtures; an always
step also tears down the CI project and its volumes after failure or cancellation.
That volume-removing step is intended only for disposable hosted CI runners,
not the developer's persistent Compose project. A hard runner termination can
prevent finally/always cleanup; GitHub-hosted runner disposal is the final boundary.

Both jobs have 15-minute timeouts. No application secrets, environment files,
database dumps, request tokens or private records are uploaded as artifacts.
Configure both named jobs as required checks in branch protection if merge gating
is desired; workflow creation does not change repository settings.

Local workflow validation uses the official
[actionlint](https://github.com/rhysd/actionlint) release, plus docker compose
config --quiet for the merged files. A passing local check is not evidence of a
hosted run. Validate changes on GitHub Actions after publication.

### pnpm store timing

Once the input is available on the hosted workflow, run CI twice at the same
revision with the same runner image and Node and pnpm versions. Enable
`cold_pnpm_store` for the cold run. The Workspace checks job skips cache restore
and installs into a freshly created runner directory. Leave the input off for
the warm run and confirm the store restore in the setup log. The workspace
checks run in both modes. The database job uses its regular store cache.

For each Workspace checks run, record the setup-node and frozen install step
durations, the cache status and the revision. Add the two durations to include
the cost of restoring the cache. Record downstream CI failures separately from
a successful install. GitHub lists timings in each run's job details.

The cache miss on `ee0bf72` took 1 s for Workspace setup-node and 6 s for
install. The cache hit on `6997a53` took 6 s and 3 s respectively. These runs
used different revisions, so they cannot establish a cache benefit. The newer
run's browser step failed after installation. [Cache miss run](https://github.com/kostjask/competition-management-app/actions/runs/44144556465)
and [cache hit run](https://github.com/kostjask/competition-management-app/actions/runs/46933338066).

## Phase 1 coverage and localization gate

pnpm test first runs pnpm test:i18n, the TypeScript AST guard against new hardcoded
JSX/accessible text. [Reviewed exceptions](i18n-hardcoded-baseline.json) are not
permission to regenerate a baseline to hide new strings. Translate new UI or
document a specific intentional-content exception. Catalogue completeness,
placeholders, plurals and invalid key/argument typechecks cover ET/EN/RU.
[LOCALIZATION](LOCALIZATION.md) owns dictionary/presenter conventions.

[api-coverage.json](api-coverage.json) owns the mounted operation/test mapping;
counts belong to the inventory or a dated run, not a second current tally here.
Runtime registration and unauthenticated-operation checks guard inventory drift.
/health uses an infrastructure shape. `pnpm test:focus api observability.test.cjs`
checks request correlation, log privacy, cohosting, disconnects, severity filtering
and bounded probe recovery. The disposable content baseline probes the real API
and public listeners with PostgreSQL. Private image GET is separately tested in
the image baseline. globalAdmin evidence is enforced by HTTP and isolated
check-admin-scope.cjs fixtures, including immediate access removal and safe
preflight. P2-SCOPE-DEPLOY still needs intended-target provenance.

Security/content, identity eligibility and recovery checks live in maintained API
unit tests and baseline child scripts. Use synthetic accounts/secrets/files,
assert denied requests preserve credentials/access/records/media, test accepted
image retrieval as well as MIME, and keep raw secrets within the test process.
check-image-boundaries.cjs deletes only its verified temporary storage root;
client images must use canonical API-origin paths without redirects/credential
query parameters. Static/contract checks do not replace browser/human workflow
review or real staging delivery. Scope-specific runners are linked below.

## Incremental UI/UX acceptance and visual regression strategy

Playwright infrastructure exists; [browser checks](#browser-and-foundation-checks)
own runner commands and delivered scope. Extend P9-BROWSER/P9-UI-REGRESSION alongside
each functional slice; remaining strategy below does not claim future coverage. Use
[UI_UX](UI_UX.md) S01–S17 contracts, [USER_FLOWS](USER_FLOWS.md) F01–F10 acceptance
and [DESIGN_SYSTEM](DESIGN_SYSTEM.md) component states as test identifiers.

| Layer | Evidence and scope |
| --- | --- |
| Existing unit/API/database checks | Keep current contract, authorization, ownership, stage, transaction, migration and localization checks. Browser visibility never replaces backend negative tests. |
| Interactive components | Add meaningful form submission, field/summary focus, dialog cancel/restore, navigation/role gates, keyboard selection and async status tests with the first shared/auth UI slice. Extend score/file/table behavior when those components arrive. |
| Browser user flows | M2: eligible signup → real/fake-provider verification → apply → independent admin approvals → returning roleless/approved status. M3: roster/entry/music/submit/scoped correction. M4: new/existing/wrong/inactive-account staff acceptance and access removal. M5: schedule → moderate → assigned scoring/autosave/submit/lock → publish/public view. Use provider fakes in CI; real email staging remains a separate release gate. |
| Recovery and abuse cases | Invalid fields, cross-event/studio URLs and commands, inactive/removed membership, expired session/link, stage/deadline change mid-edit, lost mutation response, repeated action, offline/reconnect and stale revisions as applicable. Assert authoritative result and preserved work, not only a success toast. |
| Visual regression | Reviewed synthetic state fixtures for phone 390px plus 320px reflow, portrait tablet 768px and desktop 1440px; ET/EN/RU including long labels. Cover default/focus/invalid/loading/empty/error/denied/locked and live reconnect states per component/page. Stabilize clock/data/fonts, disable nonessential animation; never put private dancer/contact/billing data or tokens into screenshots/artifacts. |
| Accessibility and language | Automated semantics/contrast checks plus manual keyboard, screen-reader announcements, focus restoration, touch, zoom/reflow/text-spacing and fluent ET/EN/RU review. Verify locale switching preserves work and displayed feedback, calendar birth dates do not shift and event timezone is explicit. Target complete delivered processes at WCAG 2.2 AA; snapshots alone cannot establish conformance. |

Extend the existing runner for concrete coverage gaps; no new dependency is
authorized merely by listing this strategy. Check in reviewed baselines only after
inspection. A visual change must be explained and approved through normal code review; do not blindly update
all snapshots to make CI pass. Keep behavior, permission and golden calculation
assertions independent of screenshots. Record revision, S/F ID, role, locale,
viewport, browser/device, network fixture and manual-review evidence for each
released milestone. Exact runner commands and CI jobs must be documented when
the infrastructure is implemented, not invented as passing commands here.


## Audit correction evidence

The [audit correction map](AUDIT_FOLLOWUP.md) links each finding to its owning task
and required cases. For each correction, record finding/task ID, revision,
permitted/denied scenarios, exact commands/results and verification limits. Add
a failing-before-fix regression where practical and confirm it passes with the
fix. Convert synthetic audit probes into maintained tests; do not change the
baseline to accept a vulnerability.

Security cases need HTTP boundary tests plus isolated PostgreSQL checks when
identity/role/token consumption, migration, concurrency or rollback is involved.
Use synthetic accounts/files; assert rejected requests leave credentials, tokens,
access, records and media unchanged. Content checks include accepted-image HTTP
retrieval behavior, not only MIME declarations. Never log real secrets.

Interactive guards/navigation/forms need browser evidence for direct URLs,
wrong-account/event, expiry, retry and delivered loading/error/empty/success/
disabled states. Include keyboard/focus and ET/EN/RU coverage, then required
manual review. Existing static tests do not satisfy browser evidence; provider
fakes do not replace real staging delivery evidence.

Close an owning task/finding only after required implementation, tests, migrations
and docs are complete. Record containment separately from a full fix; keep
deployed-data provenance, hosted CI and unperformed human/browser checks open.

## Public websites and shared CMS acceptance

WEB-STUDIO/WEB-FESTIVAL remain release outcomes. P4-PUBLIC-EDITOR has its own
CMS contract/API/PostgreSQL/cleanup/browser coverage, independently of public HTML.
Run `node scripts/test-baseline.cjs --content-only` after building API dependencies
for the focused disposable database loop; the full baseline also runs CMS, public
HTML and content-cleanup fixtures. `pnpm test:focus api content.test.cjs` and
`pnpm test:focus browser content.spec.ts` cover contracts and S20 recovery/rendering.
[CMS evidence](CONTENT_EDITOR_VALIDATION.md) owns exact results and limitations.
The continuation adds reviewed-policy fingerprint/conflict/receipt checks and
explicit publication-audit rollback to the CMS fixture. Browser coverage also
checks document switching, late preview responses, selected edition copy, current
canonical facts and keyboard focus/return after private preview.
The delayed-preview cases synchronize on request interception, the destination's
distinct editor value and completion of the released response. They cover both
success and server failure, assert no transferred preview/error/publication
readiness, and then preview the destination successfully. Use
`pnpm exec playwright test tests/browser/content.spec.ts --grep "delayed preview" --repeat-each=10`
to stress this CI regression; retain the full browser gate.
The 17 CMS admin operations are covered separately from the 27 competition
admin operations; public JSON/media have four anonymous read paths. Continue to cover:

- Anonymous published-only DTO/assets, private drafts/preview, ordinary-user/staff
  write denials, cross-site/edition substitution and no participant/private-file
  leaks. Exercise replaced/unpublished media and cache behavior.
- Draft versus published revisions, two-administrator conflicts, uncertain writes,
  explicit retry/session recovery and atomic publication/audit. Edition copies
  must exclude participants, approvals, scores and published results.
- ET/EN/RU fallback/metadata, stable public links, correct registration edition/
  language return, legacy auth/mail links and host/path/origin session boundaries.
- Hallmark rendered review, keyboard/assistive and responsive human review;
  migrated documents/links, media rights review and truthful registration state.
- Release-specific hosted TLS/domain/redirect, storage persistence, backup/restore,
  observability and rollback evidence. Studio launch and Wix replacement have
  independent acceptance; historical documents need no reconstructed score data.

The public consumer extension adds 8 `@dance/public-site` Node tests, 4 API public
entry boundary tests and 34 JavaScript-disabled Chromium cases in
`public-pages.spec.ts`. The browser matrix covers ET/EN/RU at 320/390/768/1440/1920,
actual colour contrast, focus/skip navigation, class/teacher/timetable links,
edition rules/results/handoff, fallback metadata and localized missing/error/retry.
The existing translation source guard also scans the public renderer; native HTML
enum/state/CSS attributes are not treated as visible prose.
`scripts/check-public-pages.cjs` starts isolated public listeners against the
baseline's verified random database and checks real CMS publication, private/draft/
cross-festival exclusion, metadata/live sitemap, independent external/contact
actions, approved raster reads and immediate GET/HEAD withdrawal. The ordinary
application database and existing private routes are preserved.

Start narrow with `pnpm --filter @dance/public-site test`,
`pnpm test:focus api public-pages.test.cjs`,
`pnpm test:focus browser public-pages.spec.ts` and the content-only baseline.
Build first so the public stylesheet is current. Full workspace/browser/baseline/
migration checks retain their normal gates. [Public evidence](PUBLIC_SITES_VALIDATION.md)
records the Windows CRLF-only Prisma format-check limitation separately.
Owning tasks: [website roadmap](roadmap/website.md). Hosted release and cohosting
checks remain open; local CMS/public consumer tests prove neither.

## Documentation-only changes

Run from the repository root:

```text
node --check scripts/check-docs.cjs
node scripts/check-docs.cjs
git diff --check
```

The dependency-free checker validates repository Markdown UTF-8, local file links,
Markdown heading/explicit anchors, code fences and trailing whitespace. It skips
generated/dependency directories (including Playwright test-results/reports) and external URLs; it does not validate external
websites, domain truth or every Markdown extension. Review changed claims against
source, preserve task IDs/status and inspect the final diff separately.
Application build/typecheck/lint/tests and Prisma/database commands are not required
for prose/link changes alone; run them when executable behavior/contracts change.
Historical runtime reports are not fresh validation.

Feature tests stay with their owning tasks: lifecycle/stage permissions, age/date/
format eligibility, exact scoring/ties, permission aggregation; API identity/scope/
ownership, rollback/conflict/archive/restore and media compensation. Add browser
journeys incrementally from signup/verify/apply/approve to entries, staff and live
results. No unrelated future feature needs to be tested before its implementation.

## Browser and foundation checks

Run `pnpm exec playwright install chromium`, then `pnpm test:browser`. CI installs
Chromium with its OS dependencies. Playwright global setup owns an in-process Vite server on
127.0.0.1:4177, refuses an occupied port and closes it after the run, avoiding
Windows shell/process-tree teardown. Browser test TypeScript is checked strictly
by tsconfig.browser.json as part of pnpm typecheck. The dev-only
/__fixtures/foundation route uses synthetic data and makes no API mutations.
Twelve ET/EN/RU cases cover 320/390/768/1440px, keyboard summary/field focus,
input preservation across language switches, disabled/busy states, overflow and
computed palette values. Thirteen additional role cases cover ET/EN/RU at all
four widths, exact-key/global/event/permission gates, keyboard denial recovery,
direct URLs, guest and expired sessions. The development-only scoped access
fixture uses the normal auth provider with intercepted synthetic profiles; browser
setup pins a same-origin API independent of ignored environment files. Screenshots/traces remain ignored under test-results.
Web unit checks measure semantic color pairs; visual fixture review supplements
these checks. This is initial Chromium coverage, not screen-reader/fluent review
or evidence for unfinished auth/application/scoring journeys.

Session/shell checks are in browser-session.test.cjs, session-format.test.tsx and
shell-session.spec.ts. The original session/shell scope includes 46 Chromium cases (67 in the complete
onboarding/invitation suite below):
foundation, role guards, ET/EN/RU shell/profile/navigation at four widths, expiry
recovery preserving mounted input, cross-tab verification/logout, offline failure,
explicit verification continuation, safe event returns and UTC editing from a
non-UTC browser zone. No private records or real link/session secrets enter artifacts.
Browser API URLs are pinned to same-origin /api/v1, independent of ignored env files.

The baseline additionally runs check-browser-session.cjs against its isolated
migrated database. It proves cookie/native transport, caller-only revision and
immutable audit, failure rollback, concurrent logout, other-account preservation
and immediate inactive denial. Cookie writes require an exact fixture Origin and
CSRF header. Production Secure/host-only attributes are checked separately in a
configuration-isolated child. No hosted HTTPS rollout is implied.

The full baseline additionally invokes scripts/check-foundation.cjs in an isolated
child with injected Resend-shaped provider credentials and a random encryption
key. It makes no provider network calls. PostgreSQL proves immutable audit and
bidirectional rollback, draft retry/cancel/verification retention, no intent grants,
role/studio FKs and scope denial, and durable encrypted queue rollback/retries,
worker concurrency, fixed provider request bodies and stale/expired cancellation.
See [current evidence](PHASE_2A_VALIDATION.md).

## Public onboarding and invitation lifecycle checks

routes.test.cjs covers generic signup bypass, strict owner commands and privileged
invitation command validation. The complete baseline runs check-public-onboarding.cjs
and check-invitation-lifecycle.cjs against its random isolated database: atomic
account/draft/token/audit rollback, no grants/session, owner isolation, retries,
stale/concurrent edits, verified recovery, retained cancellation, inactive denial,
resend invalidation, concurrent CAS, rollback, revoke history and expired replacement.
The expanded global-admin denial matrix covers all 20 operations. Migration 29
only extends the audit action CHECK; fresh/upgrade parity includes it.

onboarding-invitations.spec.ts adds ET/EN/RU signup/pending recovery at four widths,
local-work preservation, language switching, wrong-account sign-in/explicit
acceptance, neutral recovery, reset/link stripping, terminal/new-account invitation
and mobile administrator lifecycle controls. Synthetic screenshots remain ignored.
No real mail or human screen-reader/fluent-language review is claimed.

## Staff acceptance, offboarding and account preferences

The baseline runs check-staff-access.cjs and check-account-preferences.cjs against
its random isolated database. They prove Judge/role reconciliation across existing
combinations, one-winner acceptance, transactional audit/consumption rollback,
scoped/global-admin removal, concurrent/idempotent removal, retained Judge/Score
history, unchanged other-event access, denied restoration, strict self-only locale
writes and concurrent recipient isolation. The admin denial matrix now covers 22
operations. Route tests also enforce supported staff roles and preference contracts.

account-preferences.spec.ts adds 16 Chromium cases for ET/EN/RU at four widths,
keyboard save, 320px reflow, failure/retry/input preservation, disabled pending
state, account/browser/session precedence, clear, login/logout and a fresh tab's
persisted preference. Combined with the existing suite this is 83 cases. Stored
invitation locale/provider template checks remain in the foundation baseline.
Human fluent-language and screen-reader review, real inbox and hosted scope/rollout
evidence remain release gates. See [staff/preference evidence](STAFF_PREFERENCES_VALIDATION.md).

## Event staff administration (S17/F06)

staff.spec.ts extends the browser suite with event staff state/permission matrices,
four-width ET/EN/RU layouts, native modal safe focus/Tab/Escape/restore, retained
input through language/session changes, invite/resend/revoke/accept/remove in
separate tabs, removed and missing-assignment history, pending controls, conflict
refresh, lost removal responses and acknowledged mutations with failed readback.
Confirmation focus restores after React commits dialog removal and updated controls,
without waiting for an animation frame. The regression suspends animation frames
and verifies refresh focus, retained input and exactly one acknowledged removal.
The F06 test closes the completed invitee tab and explicitly returns to the
organizer tab. Keep focus assertions and zero retries; do not hide this failure
with timeout increases. The staff file contains 26 cases.
All browser data/links are synthetic; PostgreSQL remains the proof for real
transactional history and authorization. Current complete-suite results and the
two failed hosted checks are recorded in the
[CI correction evidence](STAFF_UI_VALIDATION.md#ci-correction-2026-11-14).

The baseline's check-staff-access.cjs now additionally verifies the global-admin
read DTO, missing event, guest/staff/scoped-admin denial, other-event exclusion,
removed/missing-Judge/unavailable-account states, accepted history and exact public
field allowlists. The global-admin inventory covers 22 operations. No schema or
migration change is needed. [Staff UI evidence](STAFF_UI_VALIDATION.md) records
commands, reviewed screenshots and remaining human/real-mail/hosted release gates.

## M2 registration lifecycle checks (2026-11-09)

Start narrow with pnpm test:registration (or node scripts/test-baseline.cjs
--registration-only after build). It uses the same random disposable database/
cleanup and initial seed as the full baseline, but omits repeated seed/deployment
checks and runs check-studio-registrations, check-registration-lifecycle and
check-event-setup.
It does not replace pnpm test:baseline or fresh/upgrade migration parity. New checks
cover independent approvals in both orders, retained assignments, correction
revisions, cancellation/reapplication races and stale/lost responses, event scopes,
admin/deadline denials, direct SQL constraints and audit rollback. No application
database or environment file is migrated/reset. Failure reporting prints stack
frames without assertion snapshots or environment values.

## Organizer event setup (S05/F05)

The full baseline invokes scripts/check-event-setup.cjs (also included in the
--registration-only mode). It proves global-admin setup authorization, strict
contact/content DTOs, readiness, source-language retention, revisioned updates,
matching creation/edit retry behavior, races, other-event preservation, direct
SQL guards and audit rollback. scripts/test-migrations.ps1 additionally checks
verbatim pre-migration event prose, unknown source language and fresh/upgrade parity.

Web event-setup.test.tsx checks calendar/DST gaps/folds, explicit offsets (including
half-hour and non-hour zones), exact stored sub-minute retention, setup prerequisites
and shared mutation contracts.
Browser event-setup.spec.ts has 27 cases across ET/EN/RU and four widths, including
computed contrast, keyboard modal/error/checklist focus, create/save/stage flows,
uncertain responses, stale comparison, language/session preservation, pending
controls and private image recovery. The final five cases add exact-instant/DST
offset retention plus S01/S02/S05 dashboard/list/detail/create and empty/error/
closed discovery captures; rail and details actions must remain on one line.
Other browser suites keep their prior scope. Run this file alone with
`pnpm exec playwright test tests/browser/event-setup.spec.ts`; do not run browser
suites concurrently because each owns port 4177 and its output directory.
Use [setup evidence](EVENT_SETUP_VALIDATION.md) for final commands/results and
human/provider/hosted limits. Screenshots/traces use synthetic data and stay ignored.

## Performance ownership and organizer register

For P3-PERFORMANCE-OWNER/CONSTRAINTS, start with
`pnpm.cmd test:focus api routes.test.cjs` and
`pnpm.cmd test:focus browser performances.spec.ts` on Windows (use `pnpm` elsewhere).
Run the full workspace, browser, baseline and migration gates before completion.
The existing baseline's `check-performances.cjs` covers explicit owners, zero
participants, direct SQL bounds/compound keys, owner immutability, active approval/
scope/stage denials, concurrency and rollback. The migration suite tests whole-DDL
refusal and full fresh/upgrade parity. [Ownership evidence](PERFORMANCE_OWNERSHIP_VALIDATION.md)
records commands/results and external release limits. The organizer register is
read-only; future entry editing/configuration retains its M3 prerequisites.

## Representative entry workspace and route transition

Use `pnpm test:focus api workspace-links.test.cjs`,
`pnpm test:focus browser workspace-transition.spec.ts`,
`pnpm test:focus browser entries.spec.ts` and `pnpm test:entry-foundations` while
editing this slice. The full workspace/browser/baseline/migration gates remain
required at handoff. Migration 42 adds dancer write receipts and revisions; the
baseline checks exact retries, stale/concurrent edits, scoped context, active
parents, immutable receipts and audit rollback. Browser setup supplies a synthetic
401 fallback for unmatched API requests so no test contacts an ambient API.
The 19 entry cases include ET/EN/RU at 320–1920px plus uncertain/session/conflict/
archive recovery, selected correction and failed-read preservation. Four route
transition cases cover queued verification, token stripping, locale and bounded
legacy redirects. [Validation](ENTRY_WORKSPACE_VALIDATION.md) records actual runs
and the missing optional Hallmark renderer dependency.

## Saved entry history and calendar foundations

For P3-HISTORY/CALENDAR-DATES, start with `pnpm test:entry-foundations`,
`pnpm test:focus api routes.test.cjs`, `pnpm test:focus web history-calendar.test.tsx`
and `pnpm test:focus browser performances.spec.ts`. Existing dancer checks now
assert native DATE/Prisma/HTTP round trips in three database-session zones;
performance checks cover immutable snapshots across roster/profile/configuration/
event edits, exact owner/event denials, stale/concurrent saves, audit rollback,
privacy field allowlists and retained archive versions. The migration suite
proves atomic non-midnight refusal, leap-day/date preservation and baseline
snapshots for active/archived entries without inventing original authors/times.
Shared calendar tests cover completed years, leap birthdays, midnight boundaries,
DST transitions and unsupported birth years. Entry submission/correction consumer
tests remain with P3-ENTRIES; there is no submission endpoint in this slice.

The full Chromium suite now has 177 cases. All 18 register cases include the
history extension: ET/EN/RU at 320/390/768/1440/1920px, keyboard/close focus,
URL/reload/session restoration and loading/empty/error/retry. Synthetic captures
remain ignored. Hallmark's static sweep and fresh-context finish review accompany
these authenticated renders; missing optional puppeteer-core prevents the skill's
own render tier. [History/calendar evidence](ENTRY_HISTORY_CALENDAR_VALIDATION.md)
records completed commands and remaining human/provider/hosted release gates.

## Organizer review and applicant applications (S06–S08/F03)

Start with `pnpm test:focus api routes.test.cjs`,
`pnpm test:focus web applications.test.tsx`, `pnpm test:registration`, and
`pnpm test:focus browser applications.spec.ts`. The full baseline now also runs
check-application-review.cjs, proving exact owner/event reads, private history/notice
DTOs, revisioned organization/event conflict races, semantic reasons, profile JSON
retry, notice/audit rollback and atomic verified draft completion. Its existing
provider-configured foundation child invokes check-review-email.cjs for encrypted
verified-account recipients, all locales, rollback, retry, acceptance and expiry.
These checks use random disposable databases, never provider network calls.

applications.spec.ts has 24 Chromium cases: ET/EN/RU at four widths, two decision
rows, filter/detail recovery, actual dashboard pending counts, confirmation focus,
synthetic signup/verify/apply/review/return, strict guest event/studio continuation,
uncertain create/save, cancellation/reapply, failed readback and session/language
input preservation, plus form-specific profile/contact validation links, focus,
isolated invalid-field states and corrected contact saves in all three locales.
Update old unsupported-route assertions when their owning
feature becomes implemented; retain hostile return/scope tests. Full workspace,
browser and migration gates remain required. [Review/application evidence](APPLICATION_REVIEW_VALIDATION.md)
records results separately from external human/provider/hosted release gates.
The API coverage inventory parses awaited baseline suite calls, including the
timed check helper; comments, string mentions and unused imports do not count as
script execution evidence. The inventory is a registration guard, not a substitute
for actually running the full database baseline.

## Studio checkpoints and organizer entry review (ADR-025)

Start with `pnpm test:entry-foundations` and
`pnpm test:focus browser performances.spec.ts` and
`pnpm test:focus browser entry-recovery.spec.ts`. The focused database runner and
full baseline invoke check-entry-workflow.cjs and check-entry-recovery.cjs. They check event/studio/actor
boundaries, current membership, configured windows and immutable rule freeze,
basic/final completeness, any-older percentage/count/duration boundaries, invalid
birth dates, exact immutable snapshot ownership, UUID retries, replaced grants,
concurrent commands and atomic audit rollback. Basic receipts omit the full roster;
final receipts retain it. ACCEPT requires a current review-pending submission.
Recovery checks cover timely withdrawal despite early lock, post-deadline denial,
same-identity restoration under structural grants, active participants, fresh
resubmission, original-operation retries after later transitions, changed reuse,
concurrency and immutable actor/snapshot/audit rollback. Option creation and policy
save are atomic; foreign IDs, ranges, freeze and audit failures cannot leave options.
Nullable unbounded format maxima are checked in saved snapshots and SQL parity.

The performance browser suite has 63 cases, including ET/EN/RU and 320–1920px
checkpoint review, configuration/editor states, keyboard/field focus, exact
DST-fold deadlines, loading/errors, scoped reopening, acknowledgement/readback
failure, uncertain-response/session recovery and explicit stale-data comparison.
The recovery/preset browser file adds 29 cases: ET/EN/RU at 320/768/1440/1920px,
keyboard confirmation/focus return, retained URL filters, lost responses/session
recovery, acknowledgement despite readback failure, stale comparisons, complete
Dance Express copies, custom option creation/range errors, freeze and discarded
option identities. Preset unit checks prove all 182 source combinations, retained
deadlines, overlapping age bands and an unbounded big group without fabricated caps.
Full workspace, database and migration gates remain required. See
[checkpoint evidence](ENTRY_CHECKPOINT_VALIDATION.md) for completed results and
the separately authorized and completed application database reset/reseed. Isolated runner success
does not imply that the ordinary application database has been migrated.
