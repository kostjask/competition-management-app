# Testing

Run commands from the repository root with Node 24 and the pnpm version pinned
in package.json. On Windows PowerShell, use pnpm.cmd in place of pnpm.

| Change | Start here | Before handoff |
| --- | --- | --- |
| Prose and links only | [Documentation checks](#documentation-only-changes) | Review claims and diff |
| Implementation | [Affected suite](#fast-development-loop) | [Workspace checks](#workspace-checks) and applicable full gates |
| UI or browser behavior | [Workflow cases](TESTING_REFERENCE.md#focused-workflow-checks) | [Browser checks](TESTING_REFERENCE.md#browser-and-foundation-checks) and [UI acceptance](TESTING_REFERENCE.md#incremental-uiux-acceptance-and-visual-regression-strategy) |
| Database and API integration | [Database policy](#development-database-and-disposable-data) | [PostgreSQL and migration checks](TESTING_REFERENCE.md#postgresql-checks) |
| CI or caching | [GitHub Actions](TESTING_REFERENCE.md#github-actions) | Verify affected jobs and cache inputs |

## Fast development loop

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
Use entry-foundations for the roster, entry, schedule and scoring HTTP checks.
It includes the [single-event rehearsal](TESTING_REFERENCE.md#focused-workflow-checks)
in a random disposable database with isolated private file storage. Run the
full baseline for separate registration, upload, upgrade and seed checks.

Once the change is stable, run the applicable workspace checks and full browser/
database/migration gates required by the task before handoff. Focused success is
never evidence that a full gate passed. After a failure, rerun the failing suite
first; repeat broader checks only for subsequent changes or unresolved concerns.
Run browser suites sequentially. They share port 4177 and the output directory.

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
existing application environment file. Build/typecheck cover the four workspace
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
