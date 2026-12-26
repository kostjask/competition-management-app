# Repository instructions

## Start and scope

1. Read [the checkpoint](DEVELOPMENT_PLAN.md). Use the requested task or the
   first actionable unchecked item in its queue. Respect dependencies and exit
   criteria. Read only the relevant roadmap section and [references](docs/README.md).
2. Inspect git status --short, relevant diffs and actual implementation before
   editing. Preserve existing work. Reconcile documentation discrepancies.
3. Select and name applicable [skills](#skill-usage) before implementation.

[Product scope](docs/PRODUCT_SCOPE.md) covers one organization, two public sites
and shared administration. Studio and Dancer describe festival entrants.
CRM, student administration and other organizers are excluded. Target addresses
grant no route, DNS or cookie change authority.

Fix the root cause within scope. Require concrete need for a new library or
downgrade. Explain material domain or architecture choices and recommend an
option first. Record broad or hard-to-reverse decisions in docs/adr before use.

## Branch freshness and overlapping work

- Before implementation identify branch, upstream and PR target. Fetch relevant
  existing refs, compare ancestry and inspect target changes and open PRs for
  overlapping tasks, contracts or migrations. Disclose remote limits.
- Use one branch per task by default. Base independent work on the current
  target. Record unmerged prerequisites, agree ownership and contracts for
  overlap, and reconcile when dependencies land. Use separate worktrees for
  concurrent edits when authorized.
- Recheck freshness and semantic overlap before integration and handoff.
  Integrate and validate through the authorized workflow or report the gap.
  Fetching existing refs is authorized. Commits, pushes, integration and
  branch, history or remote changes require explicit authorization.
- No destructive Git commands. Confirm obsolete files are inactive before
  removal. Keep generated files and secrets ignored. Never reveal credentials,
  env values, personal data or private uploads.

## Development database policy

The confirmed local development database contains disposable fixtures. Verify
the resolved target without exposing credentials before any reset or reseed.
Follow [database policy](docs/TESTING.md#development-database-and-disposable-data).
Only rewrite migrations confirmed unpublished and unused outside disposable
environments. Preserve domain history and meaningful migration tests.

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

- Add behavior tests, including a failing regression when practical and relevant
  denied, cross-event and cross-studio cases. Follow [testing](docs/TESTING.md)
  for focused checks, applicable full gates and documentation-only checks.
- Update the owning docs for changed behavior, setup or operations. Use UTF-8.
  Correct broken encoding in touched files. Update the checkpoint and roadmap
  for progress, blockers and next action. Replace stale status. Keep routine
  run counts in the handoff. Close phases only when exit criteria hold.
- Review the diff and run git diff --check. Report outcome, decisions, changed
  files, actual commands and results, remaining risks and next task. Separate
  unrelated blockers from regressions. Leave unrelated fixes to their own task.

## Skill usage

Read selected SKILL.md files first. User scope and repository rules take
precedence. Skills grant no Git, dependency or unrelated change authority.
Use repository conventions and disclose material gaps if unavailable.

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

For hard bugs, test-first work, module or domain design, review, specs or
agent instructions, follow [Matt Pocock routing](docs/agents/skills.md).
Skills marked disable-model-invocation need explicit invocation. For tickets,
specs and triage use [issue tracking](docs/agents/issue-tracker.md) and
[local labels](docs/agents/triage-labels.md). Before changing domain terms
or rules read [domain and ADR routing](docs/agents/domain.md).
