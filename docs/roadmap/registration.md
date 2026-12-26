# Detailed roadmap

Status and next action: [DEVELOPMENT_PLAN](../../DEVELOPMENT_PLAN.md).
Read only the phase needed for the selected task. Checkboxes describe technical
scope; milestone and release gates still apply. Task IDs are stable.

## Phase 3 — Registration and entry data foundations

P5-ENTRIES/S09/S10 and P5-APPLICATION-ESTIMATES consume these foundations locally.
The private music and studio checkpoint consumers are also delivered locally in
S11 and S12. The checkpoint owns current priority and release gates.
Participating studios and rosters belong to festival entry data. The public
studio site's classes and teacher content are maintained through the CMS.

Local implementation entry: the relevant Phase 2 security, onboarding, audit and
contract foundations pass; their local technical scope is recorded as complete.
An actual security regression still takes priority. P2-SCOPE-DEPLOY, real inbox
delivery and hosted/human evidence remain mandatory external release gates;
their absence does not block isolated P3 design, migrations, API or UI development.
See the checkpoint's [gate rules](../../DEVELOPMENT_PLAN.md#development-and-release-gates).
This clarification changes planning order, not deployment authorization.

The M2 registration subset is technically complete locally (2026-11-09),
including reapplication and ADR-003's application/time/approval matrix. M2 content
policy/contracts are accepted in ADR-019. P4 setup/review and P5 applicant UI now
consume these contracts; [review/application evidence](../APPLICATION_REVIEW_VALIDATION.md)
records completed local validation (2026-11-11). P3-PERFORMANCE-OWNER and
P3-CONSTRAINTS with the read-only organizer register are also complete locally
under [ADR-022](../adr/022-performance-ownership-and-constraints.md), with
[ownership evidence](../PERFORMANCE_OWNERSHIP_VALIDATION.md). P3-CALENDAR-DATES and P3-HISTORY foundations now pass under
[ADR-023](../adr/023-entry-history-and-calendar-dates.md). P3-ENTRIES-DRAFT delivers
its bounded nullable/unscheduled draft prerequisite under
[ADR-024](../adr/024-incomplete-entry-drafts.md). Studio checkpoint/history consumers
and retained withdrawal/resubmission are delivered locally under ADR-025,
completing P3-ENTRIES's data scope. Representative consumers remain P5; no
scoring/live schema is needed for M2. Validation:
[registration evidence](../REGISTRATION_LIFECYCLE_VALIDATION.md).

Checkpoint delivery (2026-11-14): the user confirmed studio-wide checkpoints and
an allowance for any older dancers, without a next-age-group cap.
[ADR-025](../adr/025-entry-submission-lifecycle.md), the completed
[director questionnaire](../ENTRY_POLICY_QUESTIONNAIRE.md) and
[supplied rules](../DANCE_EXPRESS_RULES.md) record policy and provenance.
Migration 38, shared contracts, API and Cobalt S12 configuration/review/editor
implement independent basic/final windows, immutable manifests, eligibility,
locks, acceptance, scoped reopening and reasoned exceptions. Rules freeze once
registration begins. [Validation](../ENTRY_CHECKPOINT_VALIDATION.md) owns exact
results and the completed, explicitly authorized local database reset/reseed.
Music remains independently gated. No whole M3 or external release is claimed.

- [x] P3-UX-CONTRACTS (M2/M3 local technical scope, 2026-12-03): UX-D05–D07
  are covered by the [application approvals and cutoff](../api/registrations.md#established-application-lifecycle),
  [scoped editor options and eligibility date](../api/entry-context.md), and
  [checkpoint statuses, actors, receipts and correction rules](../api/entry-workflow.md#checkpoint-status-and-next-action).
  The disposable API tests verify event-specific option IDs across identical
  labels, no setup permission, correct options while locked, loss of membership
  and either approval, and the event-local date across UTC midnight. The stage,
  DST, revision and retry checks remain with their model tasks. External M2/M3
  acceptance remains open.

- [x] P3-REGISTRATION (local technical scope, 2026-11-09): ADR-003 M2 state/action/actor/timezone/deadline/DST/correction/reason/retry/audit matrix accepted; migration 30, shared DTOs, canonical API/current clients and tests pass. Independent decisions derive access only when both approvals qualify; pending profile correction increments revision and returns organization approval to pending. Required reapply slice below passes. Live transitions remain P6-LIVE-MODEL; application/review screens and notifications remain P4/P5. See [evidence](../REGISTRATION_LIFECYCLE_VALIDATION.md).
- [ ] P3-STUDIO-IDENTITY: [ADR-035](../adr/035-shared-roster-locks.md) records the
  accepted rule that shared roster edits honor every affected active event lock.
  The [aggregate preflight and migration 54](../TESTING_REFERENCE.md#studio-identity-preflight)
  preserve retained decisions and backfill unregistered studios as pending.
  Application, entry, performance, music and derived access use the exact
  registration. The legacy event agreement still guards access during cutover.
  Withdrawn and terminal performance and schedule reads use the exact captured
  revision and show unavailable studio or roster evidence if it is missing.
  S09 roster requests and links carry the event explicitly and require its exact
  registration. The legacy event agreement still controls eligibility. Roster
  writes enforce each affected active event's locks and advance its
  enabled FINAL checkpoint in the same transaction. Entry context reports this
  availability. [ADR-036](../adr/036-versioned-studio-profile.md) documents
  the versioned profile, approval and archive commands and studio-scoped notices
  in migration 55. The S06/S08 clients use the independent studio revision.
  [Local checks](../TESTING_REFERENCE.md#versioned-studio-profile-checks-2026-12-10).
  The migration 55 upgrade fixture connects the read-only preflight to the
  replacement-key refusal and verifies preservation of studio command receipts,
  notices, delivery, audit and checkpoint evidence. Dancer photo uploads and
  downloads use the exact registration in the requested event. Studio logos
  follow studio management authority and all active registration stages.
  [Image contract](../api/images.md) and
  [local checks](../TESTING_REFERENCE.md#studio-identity-image-verification-2026-12-11).
  The [studio contract](../api/studios.md) exposes event IDs on registration
  summaries. Member contact updates use the agreed registration's event.
  [Local checks](../TESTING_REFERENCE.md#studio-profile-and-contact-verification-2026-12-11).
  The intended deployment audit and
  [application cutover checks](../TESTING_REFERENCE.md#application-cutover-checks)
  precede replacement of the event column under ADR-001.
  P5-REUSE follows the completed schema and access migration.
- [x] P3-STUDIO-NAMES (local technical scope, 2026-12-04):
  [ADR-034](../adr/034-studio-display-names.md) defines shared display names and
  review by stable studio ID. Migration 53 removes the global unique-name index.
  Organizer search, application selection and entry-owner controls distinguish
  same-name studios. HTTP and migration tests cover shared names, ownership,
  concurrent retry, profile renames and retained records. Studio restoration
  authority and reusable studios have separate policy gates.
  [Validation](../TESTING_REFERENCE.md#studio-display-name-checks).
- [x] P3-PERFORMANCE-OWNER (local technical scope, 2026-11-11): ADR-022/migration 33 store immutable studio/event-registration ownership and event-consistent keys. Controllers/DTOs/clients use canonical explicit ownership, including empty participant reads; current active membership/approval/stage checks remain enforced. Migration audits all retained performances, backfills only unambiguous owners and atomically refuses empty/mixed/missing/cross-event legacy relationships for reviewed repair, preserving IDs/participants/scores. The owning read-only Cobalt organizer register, ET/EN/RU, negative ownership, database and browser checks pass. Single-studio entries remain the target; full draft editing stays gated. [Evidence](../PERFORMANCE_OWNERSHIP_VALIDATION.md).
- [x] P3-CONSTRAINTS (local technical scope, 2026-11-11): ADR-022/migration 33 validate existing data and add row CHECKs for event dates/positive limits, positive durations/counts and age/format bounds, plus compound category/age-group/format/owner and participant membership keys. Active checks run in serializable API write transactions; CHECKs query no other tables. Direct SQL/API violations, rollback, concurrent conflicts, preservation, invalid-upgrade refusal and fresh/upgrade parity pass with the organizer register's browser scope. Score/judge event constraints remain P6-SCORING-MODEL. [Evidence](../PERFORMANCE_OWNERSHIP_VALIDATION.md).
- [x] P3-HISTORY (local technical scope, 2026-11-14): ADR-023/migration 35 foundations and ADR-025/migration 38 consumers implement immutable privacy-minimal source snapshots, migration/user/CHECKPOINT provenance, optimistic revisions, exact manifest receipts and atomic audit. Concurrent submission, current-version acceptance, scoped correction/resubmission, lost-response retries, SQL immutability/ownership and rollback checks cover the consumers. Organizer history and checkpoint acknowledgements preserve ET/EN/RU and recovery. [Foundation evidence](../ENTRY_HISTORY_CALENDAR_VALIDATION.md), [consumer evidence](../ENTRY_CHECKPOINT_VALIDATION.md). The verified local application database is now reset/reseeded; external release gates remain open.
- [x] P3-CALENDAR-DATES (local technical scope, 2026-11-11): ADR-023/migration 34 audit all retained timestamps, refuse unsupported/non-midnight values for reviewed repair and preserve existing UTC calendar days in native DATE. Shared completed-age calculation uses the event-local start date; February 29 advances on March 1 in non-leap years. UTC HTTP/Prisma mapping, leap/day/DST/session-zone and migration parity/refusal checks pass with the organizer reference-date/history UI. ADR-003/020 event/deadline instant semantics remain unchanged. Submit-time eligibility enforcement belongs to P3-ENTRIES. [Evidence](../ENTRY_HISTORY_CALENDAR_VALIDATION.md).
- [x] P3-INDEXES (local technical scope, 2026-12-03): migration 50 adds indexes
  for registrations and judges by event, memberships by user and dancers by
  studio. The measured controller queries preserve their DTOs and use fewer
  buffers on the larger fixture. The roster and representative membership
  paths also improve on the smaller fixture. Existing participant reads use
  the performance-first key. Fresh/upgrade catalog parity passes.
  [Plans, index sizes and rollout](../SCHEMA_SUITABILITY_AUDIT.md#entry-read-indexes-on-2026-12-03).
- [x] P3-DATA-HYGIENE (delivered studio/roster/entry scope, 2026-12-03). Studio
  archival records the actor and durable audit and reconciles event access in the
  same transaction. Active studio and roster reads exclude archived records.
  Retained participants, registrations and receipts preserve authorized history.
  ADR-023 covers the audited native calendar conversion. ADR-025 governs
  performance restore. Studio and dancer restoration and membership offboarding
  need their own policy before new commands can ship. [Studio contract](../api/studios.md).
- [x] P3-ENTRIES (local technical scope, 2026-11-14): ADR-024 drafts feed ADR-025 studio-wide basic/final checkpoints with receipts, independent acceptance, actor-bound retries, revision conflicts, early/deadline locks, scoped reopening, organizer exceptions, category-specific nominations, any-older eligibility, freeze and credits. Migration 39 completes same-identity withdrawal/restore/resubmission and organizer recovery: immutable operation/actor/reason, current access, structural locks, active participants, fresh acceptance and retained receipts/scores/order. [Checkpoint evidence](../ENTRY_CHECKPOINT_VALIDATION.md) and [recovery evidence](../ENTRY_RECOVERY_VALIDATION.md) record full workspace/PostgreSQL/migration/browser checks and limits. P4-ENTRY-CONFIG and P5-ENTRIES/S09/S10 consumers are complete locally. Initial estimates and the music model are now delivered; P8-MEDIA/P5-MUSIC and representative submission retain their gates. Studio approval, entry review and music acceptance stay distinct. Phase 3/M3 release remains open.
- [x] P3-ENTRIES-DRAFT (bounded local prerequisite, 2026-11-12): ADR-024/migration 36 retain one identity/immutable owner through nullable unscheduled create, completion, clearing and archive. Supplied relationships/values remain validated; current access/revisions, atomic snapshots/audit and actor/event-bound creation retry recovery apply. The Cobalt organizer inline owner/title form, missing-field/unscheduled summaries and nullable history support ET/EN/RU, keyboard and filter/session recovery. [Evidence](../ENTRY_DRAFT_VALIDATION.md). This closes the draft prerequisite; subsequent checkpoint/history and reversible recovery complete the parent data scope above. Representative UI remains P5.
- [x] P3-MUSIC-MODEL (local model scope, 2026-11-18): ADR-028/migration 44 define immutable registration ownership, optional exact-owner performance association, private validated version metadata/current-version isolation and immutable operation history. Strict shared DTO/command/state contracts separate confirmation, organizer acceptance and reopening; bytes stay outside PostgreSQL. PostgreSQL constraints, invalid metadata/foreign pointers/history and transition tests plus fresh/upgrade parity pass; [evidence](../APPLICATION_ESTIMATES_MUSIC_VALIDATION.md). No upload/playback endpoint or control is enabled: configured limits/private staging/access/replacement/cleanup remain P8-MEDIA, and S11/organizer consumers remain P5-MUSIC.

- [x] P3-REGISTRATION-REAPPLY (local technical scope, 2026-11-09; required slice of P3-REGISTRATION): canonical POST accepts same-studio/event reapplication, retaining studio/registration IDs, memberships and audit history. Revisioned cancellation stores CANCELLED; stale/lost-response/concurrent create/cancel/reapply, wrong owner/event, inactive membership, deadline/admin/closed-stage denial and audit rollback pass in HTTP/PostgreSQL. Reapplication uses the exact studio and event. P5-APPLICATION owns browser recovery. See [evidence](../REGISTRATION_LIFECYCLE_VALIDATION.md).

Exit for M2 subset: P3-REGISTRATION including REGISTRATION-REAPPLY and relevant migration invariants pass on empty
and representative databases. P3-STUDIO-IDENTITY must pass before multi-event reuse;
a single-event application does not require reuse. Exit for the full phase/M3:
entry/roster/music invariants and preservation tests pass. Scoring/scheduling remain
separate Phase 6 dependencies and cannot block registration-only delivery.

## M3 and reuse sequencing

After the local M2 workflow works, establish explicit performance ownership,
calendar dates, event-consistent constraints and history/revision designs before
P3-ENTRIES. Event timezone/deadline semantics already belong in P3-REGISTRATION;
the remaining dancer date/age work must not delay M2. P3-MUSIC-MODEL precedes
P8-MEDIA/P5-MUSIC; scheduling and scoring remain later consumers.

ADR-034 governs display names. P3-STUDIO-IDENTITY must precede P5-REUSE and
shared cross-event edits. Coordinate its migration with the name and history
decisions. Neither global
reuse nor that migration is required for the single-event M2 workflow or a
single-event M3 entry, provided ownership/history invariants are satisfied.
P3-INDEXES uses the actual queries delivered by each workflow; P3-DATA-HYGIENE's
needed audit/active/referential fields are handled with their owning model task.
Do not use these broad reviews to defer required integrity checks, or to add
unsupported restore/reuse work to the M2 critical path.
