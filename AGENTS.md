# Repository instructions

Applies repository-wide. TypeScript monorepo: apps/api (Express/Prisma), apps/web
(React/Vite), packages/schemas (shared Zod contracts), packages/types (types that
cannot be inferred). [Documentation map](docs/README.md).

## Start and scope

1. Read [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md), then only the selected task's
   roadmap section and relevant docs from [the map](docs/README.md). Check active
   phase, priority and prerequisites; use headings/rg instead of loading whole
   specifications. Historical reports are optional evidence, not current instructions.
2. Inspect git status --short and relevant diffs before editing. Existing edits
   belong to the user: preserve them; no reset/discard/overwriting or unrelated reformatting.
3. Inspect implementation; reconcile code/doc mismatches before relying on docs.
4. Without a selected task, choose the highest-priority actionable unchecked item
   in the checkpoint queue. Respect documented dependencies/exit criteria; later work
   needs its plan gates or an explicit user request. Do not add unrelated roadmap work.
5. Before implementation, select applicable skills using [Skill usage](#skill-usage)
   and [Matt Pocock skill routing](docs/agents/skills.md) where relevant. Name the
   selected skills in a progress update.

[Product scope](docs/PRODUCT_SCOPE.md) owns the agreed single-organization target:
new public studio site, replacement festival portal and shared administration for
the developer/director. CMS is in scope; CRM/student administration and additional
organizers are not. Existing Studio/Dancer models describe festival entrants.
Public sites and operational workflows have separate release gates; target
addresses do not authorize route, DNS or cookie changes.

Fix root causes with simple, focused changes following existing conventions.
No dependency downgrade/new library without concrete need. Record broad or hard
to reverse architecture choices in docs/adr before dependent work. If ambiguity
materially changes domain behavior/architecture, explain options and recommendation first.

## Branch freshness and overlapping work

- Before implementation, identify the current branch, upstream and intended PR
  target. Fetch the relevant remote refs, compare ancestry/divergence and inspect
  target changes affecting the selected task. If remote access is unavailable,
  disclose the freshness limit and use available local evidence.
- Check existing implementation and open PRs for the same roadmap task, shared
  contracts and migrations before building it. Continue or extend existing work
  where appropriate. Use one implementation branch per task by default; intentional
  overlap needs a clear integration owner and agreed shared contracts.
- Start independent tasks from the current intended target. For work depending
  on an unmerged PR, record that prerequisite and use its implementation as the
  base through the session-authorized Git workflow. Reconcile the dependency when
  it lands before continuing dependent changes against the target.
- Recheck target freshness before final integration validation and handoff.
  Review semantic overlap even when Git merges cleanly, especially competing
  migrations, schema/DTO changes, routes and task completion claims. Integrate
  relevant target changes through the authorized workflow and validate the
  resulting combination. Report outstanding integration or freshness limits.
- Use separate worktrees for concurrent working-copy isolation when authorized.
  Coordinate overlapping task/file ownership across those worktrees as well.

## Development database policy

The user confirmed on 2026-10-25 that the current development database contains
only disposable test data, with no real user/production data to preserve. Choose
the schema/model best suited to the project; reset/reseed that database and
replace fixtures when useful within the selected task. Do not add legacy
compatibility, backfills or preservation complexity solely for existing test rows.
Before destructive database work, verify the resolved connection target is this
disposable development/test database without exposing credentials; do not assume
other environments are disposable. Applied migration history may be rewritten
only after confirming it is unpublished and unused by non-disposable environments.
Domain integrity/history behavior and meaningful migration tests still apply;
existing source/Git edits must always be preserved. Operational details:
[TESTING](docs/TESTING.md#development-database-and-disposable-data).

## Contracts and backend

- Keep strict TypeScript; no any, unsafe casts or implicit unknown handling.
  Infer transport types from shared Zod schemas instead of duplicating interfaces.
- Validate all external input on the backend. Align Prisma/migrations, schemas,
  serialized DTOs, clients and UI. HTTP dates use documented ISO strings/calendar
  dates; one canonical endpoint per operation. Keep examples/payloads synchronized.
- Routes compose middleware/controller calls; non-trivial behavior belongs in
  established controllers/services. Use centralized config, errors and global handler.
- Backend is the security boundary: enforce authentication, permissions, event
  scope, ownership and active records. Verify every supplied entity relationship;
  never trust client event/studio/user/dancer/performance/judge/score associations.
- Use transactions for atomic multi-record work; consistent domain soft-delete
  and audit fields. Review preservation, indexes, constraints, referential actions
  and rollback. Add migrations; edit applied history only when confirmed unpublished/disposable.

## Frontend

- Current UI is a placeholder rejected by the user. UI design/redesign work must
  use the hallmark skill and follow [the full-redesign direction](docs/DESIGN_SYSTEM.md#required-full-redesign);
  existing styling and passed technical checks are not visual approval.
- Align role keys/event scopes with backend; UI gates provide usability only.
  Use shared contracts and API helpers, no feature-level fetch.
- Provide loading, empty, validation/server-error, success and disabled states;
  semantic HTML, keyboard access, responsive layout and clear focus.
- All user-facing text must be translatable in ET/EN/RU unless explicitly temporary.
  Keep component/context state until a broader state solution is demonstrably needed.

## Validate and maintain

- Add/update behavior tests where infrastructure exists; add a failing-before-fix
  regression when practical. Include denied/cross-event/cross-studio cases.
- For prose/link-only edits run [documentation checks](docs/TESTING.md#documentation-only-changes).
  During implementation, use the [fast development loop](docs/TESTING.md#fast-development-loop)
  for affected suites while editing, then run the applicable full gates once the
  change is stable. After fixes, rerun the failing suite first; repeat broader
  checks when subsequent changes or unresolved concerns justify them.
  For implementation, start narrow, then run applicable tests, typecheck, lint, build and Prisma
  format/validate/generate; database changes also need migration/API integration
  checks. Commands and isolation: [TESTING](docs/TESTING.md).
- Claim success only for completed commands. Report exact environmental,
  dependency/database or unrelated blockers separately from change failures;
  do not fix unrelated failures without a request.
- Update docs when setup/env/contracts/architecture/workflows/operations change.
  Use UTF-8; correct mojibake in touched files or a dedicated docs task.
- Before completion update the checkpoint and owning roadmap: completed tasks,
  stale statements, risks/blockers, new work in its phase, next concrete action.
  Do not close a phase before exit criteria. Place outside-plan work appropriately
  or explain why it stays outside. Keep current state separate from historical evidence.

## Skill usage

Use relevant installed skills selectively; read their SKILL.md before applying
them. Do not load every skill for every task.

- ub-mode: use for nontrivial implementation, bug fixes and refactoring.
- hallmark: use for new UI design, preserving docs/DESIGN_SYSTEM.md,
  accessibility and ET/EN/RU requirements. For existing designs, use only
  when the user explicitly requests Hallmark auditing or redesign.
- impeccable: use `critique` for a usability review of an existing flow, `shape`
  when the task or information hierarchy needs rethinking, and `harden` for
  responsive, localization and error-state gaps. Ground the review in a rendered
  screen or flow and use the existing DESIGN.md and relevant product docs.
- ui-ux-pro-max: use for targeted research when comparing interaction patterns,
  layouts or visual options. Follow the project design brief when selecting an
  option and keep exploratory recommendations out of the design system until agreed.
- web-design-guidelines: use for a focused review of implemented web UI. Check
  semantic controls, labels, keyboard focus, touch targets, and form behavior
  in the affected files. Pair findings with the relevant rendered interaction checks.
- security-best-practices: use for explicitly requested security reviews,
  security guidance or secure-by-default implementation.

Repository instructions and user scope take precedence. Skills do not
authorize additional dependencies, Git mutations or unrelated changes.
If a skill is unavailable, follow repository conventions and disclose
any material limitation.

## Agent skills

Use the installed `mattpocock-skills@mattpocock` plugin for applicable work.
Read the [skill routing guide](docs/agents/skills.md) when diagnosing a hard bug,
working test-first, designing a module or domain change, reviewing changes,
planning from a spec, or editing agent instructions. Load the matching `SKILL.md`
and keep the repository workflow above. Skills marked `disable-model-invocation`
require an explicit user invocation.

- **Issue tracker.** Use the checkpoint and owning roadmap for task status. Read
  [issue tracking](docs/agents/issue-tracker.md) for specs, tickets and triage.
- **Triage labels.** Read the [local state mapping](docs/agents/triage-labels.md)
  when producing or triaging tickets.
- **Domain docs.** Read the [domain rules and ADR routing](docs/agents/domain.md)
  before changing domain terminology or rules.

## Git safety and handoff

No commits, push, branch/history/remote changes without explicit authorization.
Fetching existing remote refs for the freshness checks above is authorized;
working-tree integration, branch/history changes and publication follow the
session's authorization.
No destructive Git commands or removal of apparently obsolete files without
confirming they are not active work. Keep generated files/secrets ignored; never
expose env values, credentials, tokens, personal data or private uploads.
Review final diff and git diff --check.

Handoff: outcome/why, key decisions, changed files, commands/results, remaining
risks/deferred work, and the next recorded task. Do not claim completion while
required implementation/tests/migrations/docs/plan updates remain unfinished.
