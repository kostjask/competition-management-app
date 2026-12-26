# Development checkpoint

Updated 2026-12-26. [Product scope](docs/PRODUCT_SCOPE.md) defines the audiences
and features. [Roadmaps](#task-map) own task status and prerequisites.
Use the [documentation map](docs/README.md) for implementation references.

## Next action

**P6-RECOVERY. Rehearse one synthetic edition when manual testing resumes.**
Use the [handoff checklist](docs/MANUAL_TEST_CHECKLIST.md#automated-companion-checks)
to follow the same performance across representative, organizer, moderator
and judge screens. Check actual device recovery with the [venue runbook](docs/LIVE_REHEARSAL.md).
Manual testing remains deferred by the user. Record blockers before adding features.

## Implementation order

Keep feature expansion paused. The [simplification review](docs/roadmap/operations.md#simplification)
is complete. Address concrete security or integrity regressions first. Prioritize observed
rehearsal defects, then prepare deployment. Public content approval can proceed
independently. The read-only audit, venue and hosting checks below need access.

## Current state

- The [scoring baseline](scripts/check-scoring.cjs) follows one event from
  a verified representative applying through both approvals, music, submission,
  scheduling and private finalization. Account setup and staff assignments are
  fixtures. Browser handoffs and live network recovery still need rehearsal.
- One organization runs a studio site, a Dance Express portal and a shared
  workspace. Public and workspace edition selections are independent.
- Both public sites and the multilingual CMS work locally. Director-approved
  content, publication checks and hosted acceptance remain open.
- Local workflows cover applications, independent approvals, staff access,
  entries, private music, submission, scheduling, judging and private results.
  Human acceptance and venue recovery remain open. No external milestone is complete.
- Before P5-REUSE, verify the intended deployment, run the read-only relationship
  audit and complete the [studio cutover checks](docs/TESTING_REFERENCE.md#application-cutover-checks).
  Phase 3 remains open. Preserve Studio.eventId until the cutover conditions hold.
- Hosting access is needed for WEB-STUDIO staging, backup and restore checks.
  Coordinate [venue rehearsal](docs/LIVE_REHEARSAL.md) on the intended network
  and devices. Use the [manual checklist](docs/MANUAL_TEST_CHECKLIST.md) when
  human review resumes.
- Past-edition browsing, P7-PUBLISH and P7-EXPORT remain deferred. Confirm
  publication and correction policy before exposing calculated scores.

[Earlier delivery details and keyboard recovery evidence](docs/history/checkpoint-2026-12-26.md)
are historical. Keep routine command results in the handoff.

## Task map

Phase numbers assign technical ownership; outcome dependencies determine delivery.
Existing task IDs and technical completion remain valid.

| Scope | Task file |
| --- | --- |
| Phase 0–1 completed technical slices | [Completed](docs/roadmap/completed.md) |
| Phase 2A foundations / 2B auth and onboarding | [Foundation](docs/roadmap/foundation.md) |
| Phase 3 participating-studio registration / entry data | [Registration](docs/roadmap/registration.md) |
| Phase 4 organizer setup / review | [Organizer](docs/roadmap/organizer.md) |
| Phase 5 applicant / representative UI | [Studio](docs/roadmap/studio.md) |
| Phase 6–7 scheduling / judging / results | [Competition](docs/roadmap/competition.md) |
| Phase 8–9 providers / quality / operations; optional backlog | [Operations](docs/roadmap/operations.md) |
| Cross-phase studio/festival websites / CMS | [Website](docs/roadmap/website.md) |
| Cross-phase I18N tasks | [Localization](docs/roadmap/localization.md) |
| Documentation tasks | [Documentation](docs/roadmap/documentation.md) |

## Development and release gates

| Gate | Required before | Implication |
| --- | --- | --- |
| Local technical prerequisites | Dependent design/code/migrations/UI | Consume implemented auth/scope/audit/contracts as applicable; do not block isolated work on missing hosted evidence. A concrete security regression takes priority. |
| Domain/model decisions | Dependent behavior/schema changes | P4-PUBLIC-MODEL/ADR-026 design is complete for CMS/edition/publication/URL/storage; implementation must enforce it. Existing registration/entry/staff ADRs remain; live operations and scoring follow ADR-030, ADR-031, ADR-004 and ADR-032. |
| Intended-target deployment safety | Retained/hosted migration/deployment and event deletion | P2-SCOPE-DEPLOY, verified target/provenance, backups and coordinated rollout remain mandatory where consumed. Disposable local policy does not cover other targets. |
| External workflow release | Exposing each released workflow | Require its implementation, hosted CI/ingress/observability/deploy/restore and human language/assistive checks. Real mail is required for released verification/invitation/recovery flows. |
| Public publication | Anonymous content/assets/results | Explicit published DTOs/assets/revisions, private previews and cache/unpublish rules; no private participant data or scoring drafts. Content publication never changes event stage or approvals. |

Public websites need no visitor login. Shared administration does not grant
public access to protected APIs or staff access to unrelated tasks. A limited
public-site launch may link to the approved existing registration/contact method;
it must not promise unfinished application/scoring functions. Deployment/domain
changes and cancelling Wix require explicit authorization after reviewable checks.

## Milestone gates

Public outcomes are added alongside existing operational milestones; no M1–M5
requirement or completed technical slice is removed.

| Milestone | Outcome | Required work |
| --- | --- | --- |
| WEB-STUDIO | Director can maintain and publish the new studio website | P4-PUBLIC-MODEL/EDITOR/STUDIO-PAGES; approved new content/media; domain/HTTPS, public boundary, SEO/locale, backup/restore and human review for released scope |
| WEB-FESTIVAL | Dance Express homepage serves the chosen edition | P4-PUBLIC-MODEL/EDITOR/PUBLIC-PAGES, P4-DANCE-EXPRESS-HOME, approved content, verified registration handoff, hosted acceptance and authorized deployment |
| M1 | Stable technical/security foundation | Phase 1; P2-SCOPE-INTEGRITY/SCOPE-DEPLOY/IDENTITY-TOKENS/AUDIT/PRIVACY/AUTH/ROLES (including ADMIN-SCOPE)/BOUNDARIES (including UPLOADS/ERRORS)/SESSION/INVITE-IDENTITY |
| M2 | Verified applicant applies to one event, tracks both approvals and resumes; organizer configures/reviews | M1; P2-ONBOARDING-MODEL/SIGNUP/EMAIL; P3-REGISTRATION (including REAPPLY); P4-CORE/REVIEW; P5-APPLICATION |
| M3 | Approved representative saves entries/music, submits and handles corrections | M2; P3-PERFORMANCE-OWNER/CONSTRAINTS/HISTORY/CALENDAR-DATES/ENTRIES; P4-ENTRY-CONFIG; P5-ENTRIES/MUSIC/SUBMISSION; P8-MEDIA |
| M4 | Intended staff accepts scoped invitation; removal preserves history | M1; P2-STAFF-MODEL/INVITE/JUDGE-ACCEPT/OFFBOARD/EMAIL; P4-STAFF |
| First live Dance Express | One edition runs from applications through private results review | M3 + M4; Dance Express workspace landing, scheduling, moderation, judging, private results, venue rehearsal and applicable hosted release gates |
| M5 | Rehearsed competition operation, recovery and reproducible published results | M3 + M4; Phases 6–7; applicable Phase 9 operations |

Every external milestone needs delivered-scope P9-BROWSER/OBSERVABILITY/DEPLOY/
RECOVERY and applicable locale/accessibility/privacy review. M1 needs
I18N-CONTRACT/CORE/VALIDATION; M2/M4 add delivered I18N-UI/FORMATTING/PREFERENCES/QA;
M3/M5 extend to entries/scoring/exports/results. Public content consumes ADR-019
and its own locale/metadata/editor QA. Historical published documents need no
score import; new calculated results require Phase 7. No external milestone is
currently declared complete. Pending external evidence is not a blanket local
development gate or authorization for publishing unfinished workflows.

## Completion rules

**Technical slice:** explicit scope; reviewed schema/migration/preservation and
rollback implications; aligned shared contracts/DTOs/client paths; backend
authorization, relationship, inactive-record, invalid-input and conflict checks;
applicable commands actually pass; docs/plan/evidence and final diff updated.
Exceptions must be explicit. Existing completed backend slices stay completed
when separately scoped UI/provider/audit work is pending.

**Releasable workflow:** all milestone prerequisites plus usable UI, truthful
server acknowledgement, safe retries and network/session/stage/conflict recovery;
ET/EN/RU including errors/emails, locale metadata/formatting and fluent review;
keyboard/focus/screen-reader and phone/tablet/desktop checks; durable sensitive
audit events and negative scope tests; browser and staging/deploy/restore evidence
tied to revision. No phase/milestone closes with required work unfinished.

For UI work, read only the relevant S01–S20 screen, F01–F12 flow and UX-D decision
in [UI_UX](docs/UI_UX.md), [USER_FLOWS](docs/USER_FLOWS.md) and
[DESIGN_SYSTEM](docs/DESIGN_SYSTEM.md). They define target behavior, not delivered
features. [TESTING](docs/TESTING.md) owns commands and evidence requirements.
