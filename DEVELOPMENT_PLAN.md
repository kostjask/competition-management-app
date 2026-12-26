# Development checkpoint

Updated: 2026-12-26. This file owns current priority, state summary and release
gates. [Product scope](docs/PRODUCT_SCOPE.md) owns audiences/features; roadmaps own
task checkboxes. [The map](docs/README.md) routes selected work to its docs/source.

## Next action

**P9-BROWSER — check keyboard recovery.** Use Tab from the failed
workspace lookup to reach Retry, then activate it with Enter. Check the
same keyboard path from an application error summary to a field inside
a collapsed section. This can proceed locally while
venue rehearsal and the intended deployment audit need external access.
[Operations roadmap](docs/roadmap/operations.md#app-redesign-delivery-order).

**Studio music isolation (2026-12-26).** The synthetic signup journey now
saves two drafts in one studio. Chromium verified that the second draft
shows no tracks, closing Music and the editor restores the title search,
and searching for the first draft reopens its linked track. Disabling the
entry filter in a temporary browser response made the empty-state assertion
fail. When both drafts have music, a stale track ID in the URL leaves
the requested entry's track selected. The ET/EN/RU creation message now
asks the representative to choose and upload a file.

All 131 application, entry and music Chromium cases passed before the
copy change. The 17 focused cases passed afterwards, including the stale
link. Render review covered 320px Night in all three languages. Workspace
tests passed on retry after a public startup timeout. Private file access
and human acceptance have separate checks.

**Studio music (2026-12-11).** The returning applicant journey now creates
a linked track from the saved draft, checks its entry title and returns via
the editor to the same studio's list. Music shows the title only when the
performance, registration, studio and event match. Upload limits sit beside
the file controls on desktop and before the picker on phones. Render review
covered 320px Russian Night, 390px English Day and 1440px English Night.
Of 131 Chromium cases across applications, entries and music, 130 passed
together. The 1920px Russian roster timed out waiting for its initial table
and passed twice in isolation. Human review of the
[S11 workflow](docs/ui/studio.md#s11--music-upload) remains open.

Use the [base app manual checklist](docs/MANUAL_TEST_CHECKLIST.md) to rehearse
the delivered workflows and record gaps in human acceptance.

**Public studio redesign (S18, 2026-12-11).** The studio homepage now opens
with a dance image and Find a class, followed by published timetable details.
The [studio roadmap](docs/roadmap/website.md) keeps director approval and
hosted checks open. Review the new design with actual classes and an approved
studio photo. The local preview uses synthetic content and generated artwork.

**Dance Express dashboard (2026-12-11).** Load failures preserve keyboard
focus. Both edition migrations are applied to the local development database.
The workspace lookup succeeds with no linked edition. Link an event to a
festival edition before checking the organizer selection in rehearsal.

**Studio and staff navigation (2026-12-11).** My applications now links directly
to entries after both approvals and retains the status link. Retrying a failed
studio or draft lookup checks the director's selection again. Studio workspace
and staff assignment tabs use localized page titles. Chromium verified keyboard
access to the entry editor in ET/EN/RU and access to assigned work with no
current assignment or edition. The synthetic signup and approval journey now
saves and reopens the first draft through the current edition and verifies
that a denied studio link shows no editor. All 164 Chromium cases across
applications, entries, judge, moderator and shell passed. The extended signup
case passed separately against the same synthetic server. Workspace tests,
typecheck, lint, build and Prisma checks passed. Human acceptance remains open.

**Dance Express redesign (S19, 2026-12-12).** The local homepage uses a
festival poster in ET/EN/RU with a generated dancer when no artwork is
published. Review the [homepage](docs/roadmap/website.md) with the director
between editions and with the intended edition, artwork and registration link.
Hosted acceptance remains open.

**Dance Express public homepage (P4-DANCE-EXPRESS-HOME).** The director can
choose a published edition independently of the signed-in workspace. The
ET/EN/RU roots feature that edition and link to its registration, rules,
judges, results and contact. Clearing or withdrawing the selection restores the
general Dance Express homepage. The existing edition URLs continue to resolve
published content. All 140 public-page and CMS Chromium scenarios passed with
synthetic material. Fresh and upgrade migration checks preserved the existing
workspace choice. The full PostgreSQL baseline and workspace tests passed when
rerun separately. Hosted acceptance still needs approved copy, artwork, live
registration and verification of any links selected for publication.
[Public homepage contract](docs/api/public-pages.md#content-language-and-metadata).

**Public festival schedule (2026-12-12).** Edition CMS revisions now carry an
optional festival schedule. The published edition shows it to visitors on the
homepage and edition overview. Representatives can open Studio workspace from
the festival cohost. CMS, public pages and applications passed 207 of 208
Chromium cases together. The application profile timed out at 768px and passed
in isolation. The full PostgreSQL baseline verified publication, withdrawal
and the cohost link’s anonymous API boundary. The director still
needs to publish the intended edition’s schedule and verify the handoff on the
intended host.

**Dance Express signed-in workspace (P9-UI-REDESIGN).** The organizer dashboard
and revisioned edition selector are implemented locally. The director's choice
also guides studio applications or approved entries, judge scoring, and the
moderator's first assigned session. No edition or assignment has an explicit
empty state. My applications, My assignments and private event records preserve
access to older work, and direct links retain their event, studio and session.
All 29 focused Chromium scenarios passed across ET/EN/RU, with the studio chooser
rerun after adding the edition name. The full disposable PostgreSQL baseline
verified role destinations, same-event staff scope and removed access. Workspace
tests, typecheck, lint and build passed after rerunning two timing-sensitive tests.
Fresh and upgrade parity for the workspace selection migration passed in the
organizer slice. Human acceptance remains open.

**Local redesign delivery (P9-UI-REDESIGN).** The user rejected the
rendered Material Studio and Backstage implementation. The
[app-wide UX audit and redesign plan](docs/UX_REDESIGN_PLAN.md) records
source and rendered findings, control decisions and acceptance by role.
Keep the Material action hierarchy and reduce the corner radius. The redesign
must address role and event navigation, task hierarchy and complete Day and Night modes.

The [organizer workspace audit](docs/UX_REDESIGN_PLAN.md#organizer-workspace-audit-2026-12-11)
and follow-up are implemented locally. The organizer landing puts live events
first and opens the stage-specific task directly. Event names open the
overview, preferred dates and venue help distinguish editions, and both
pending-review shortcuts stay scoped to the row. The [event navigation audit](docs/UX_REDESIGN_PLAN.md#organizer-event-navigation-audit-2026-12-11)
delivered a grouped phone panel and desktop rail with the selected event and a
route back to All events. The open phone panel keeps the page's scroll position.
Shared workspace headings keep their plain appearance during automatic route
focus, with visible keyboard focus for controls and the skip link.
All 57 browser checks for the shell, roles and shared controls passed.
The [button and link audit](docs/UX_REDESIGN_PLAN.md#button-and-link-naming-audit-2026-12-11)
records 417 control declarations and proposed labels. Apply relevant control
labels in the Dance Express workspace pass. The returning applicant's entry handoff is covered locally.
Director and venue acceptance remain open.

The first implementation pass is locally available. The development-only
`/app/__fixtures/redesign` exercises organizer event-to-Live, applicant-to-next-task,
and judge sign-in-to-score with sample data. The working app has a compact header,
assignment-based staff destinations, application landing, shared control and
sign-in improvements, and persisted Day/Night/System with a venue-aware default.
The two final focused Chromium runs passed 100 scenarios. They include the
appearance check before React mounts, localized screen checks from 320 to
1920px, and retained scoring, queue and submission recovery. Day and Night
contrast tests, workspace tests, typecheck, lint and build passed. The local
API accepted an organizer sign-in and the organizer-only navigation showed
no Moderator destination. Hallmark's static sweep reported no floor or reflex
failures. Its renderer lacked Puppeteer, so rendered review used Playwright.

Header feedback replaced the native language and appearance controls with
compact disclosures and gave Account the same trigger style. The current
language stays visible, and Venue-aware and Match device explain their
behavior. Keyboard focus stays in the header when delayed page content loads.
The focused Chromium checks passed in ET, EN and RU at 320, 390 and 1440 px
with Day and Night captures. The follow-up run passed 34 shell, form and
language regression scenarios.

The working app now has the full organizer event rail, a stage-specific overview
action, and more compact moderator and judge screens. Live links return signed-out
operators to the selected stage after sign-in. The 255-case Chromium run passed
248 initially. All 21 focused cases passed after the final changes, including the
seven initial failures and the new stage-specific overview check. The checks cover
ET/EN/RU, Day and Night, keyboard navigation, exact sign-in return and discarded
navigation with drafts intact. Workspace tests, typecheck, lint and build passed.
User acceptance and physical venue rehearsal remain open.

Application review now opens a dedicated detail view on phones and pairs the
queue with the selected studio on desktop. The selected review type leads the
detail. A successful save preserves the other decision's unchanged draft.
My applications now offers saved-draft recovery and directs returning studios
to status or a correction. All 137 Chromium scenarios passed across applications,
event setup, onboarding, shared forms and sign-in. Rendered captures cover phone
and desktop in Day and Night. Workspace tests, typecheck, lint and build passed.
The browser suite used synthetic accounts. Human acceptance remains open.

The S09–S12 studio entry redesign is implemented locally. The approved application
opens the exact studio's entry list. Roster editing is focused on phones and
paired with the roster on desktop. Entry search survives editing. Music leads
with the current track. Closing it restores the entry search and state filter or
returns to the selected checkpoint.
Checkpoint review shows blockers and lock scope before submission, with music
and history afterwards. The organizer register groups title, studio and state
filters. Human acceptance remains open.

The Chromium run passed 209 of 210 cases. The withdrawal recovery case passed
after the test waited for the newly selected filter's rows before expiring the
session. Focused reruns verified the final changes and locked checkpoint
assertions in ET/EN/RU at 320–1920 px. Day and Night captures, Hallmark and
Impeccable source checks, workspace tests, typecheck, lint, build and Prisma
generation, validation and format checks passed. Documentation checks passed
with pre-existing ignored Hallmark scratch files excluded.

S13 scheduling and scoring setup are redesigned locally. Stage and session
selection lead directly to the queue. Same-named sessions show their stage and
start time. Management and saved print/history have their own section, while
the schedule preview names the event-wide save scope. Scoring groups rubric
versions, category bindings and session panels, with separate saved readiness
and a preview of the proposed revision and its assignments. Both workbenches
offer review after the last editing controls and return focus to the trigger
when preview closes. Human and venue acceptance remain open.

All 46 schedule and scoring Chromium scenarios passed. The checks cover
ET/EN/RU at 320–1920 px, Day and Night, keyboard queue editing, same-named
sessions, event-wide confirmation, print from Night and exact-operation
recovery. The independent review confirmed the revised Russian action labels
fit at 320 px. Hallmark and Impeccable source checks passed.

S16 private results is redesigned locally. The calculation and group selectors,
readiness and next action precede the ranks. Save calculation and finalization
are separate. Finalization reviews the saved revision with its snapshot,
timestamp and scoring evidence. A restored session cannot replace that review
with a newer revision. Saved-history selection keeps keyboard focus while
the selected snapshot loads. Server reconciliation groups refresh, exact retry
and use-current-state. Human acceptance and the public results decision remain open.

All 50 Chromium checks in Results and Event Setup passed. Results coverage
includes ET/EN/RU in Day and Night at 320–1920 px, the pinned snapshot after
sign-in recovery and exact retry after a lost response. The rendered review
confirmed single-line ranking headers at 320 px. The shared Russian event rail
can still wrap its Live console label on desktop.

S17 event staff and invitations are redesigned locally. Assignments lead the
event view, pending invitations and history have separate sections, and All
invitations links back to event staff. Revoke and remove confirm the named
person, event and role. Status refresh preserves inputs and acknowledged
changes. Existing invitees can sign in to the intended account inline and
accept explicitly. The event workspace opens after profile verification.
New invitees with another account signed in can use the email link in a private
window. Human acceptance and hosted mail verification remain open.

All 109 Chromium checks passed for staff, invitations, onboarding, sign-in
and role navigation. A 16-case follow-up passed after keeping the mobile
event-menu chevron beside the current section. Staff coverage spans ET/EN/RU,
Day and Night and 320–1920 px. Playwright captures confirmed the revised
labels and layout. Hallmark and Impeccable source checks passed. Workspace
tests, typecheck, lint, build and Prisma generation, validation and format
checks passed. Documentation checks passed with ignored Hallmark scratch
files excluded. The target recheck matched local main at `6ac0c66` and found
no open PRs.

S18 public studio discovery and joining are redesigned locally. Find a class
leads the homepage. Scheduled classes link to their timetable slot, and
Joining puts published email, phone and social links beside the studio's
guidance. The timetable groups sessions by weekday and leads to joining.
The homepage uses a published photo when available and shows published
timetable details. Day and Night follow the device preference without scripts.
Director approval of public content and WEB-STUDIO release evidence remain open.

All 61 public-page Chromium checks passed with JavaScript disabled. Studio
coverage includes ET/EN/RU, both device appearances, 320–1920 px, class and
teacher links, joining contacts, sparse publication and language changes.
The rendered review confirmed the Russian navigation fits at 320 px.
Workspace tests, typecheck, lint, build and Prisma generation, validation
and format checks passed. The full disposable PostgreSQL baseline passed,
including the published homepage photo and immediate media withdrawal.
Hallmark source checks and Impeccable passed. Playwright supplied the visual
captures. Documentation checks passed with ignored Hallmark scratch files
excluded. The target recheck matched local main at `6ac0c66` and found no open
PRs.

S19 festival discovery and edition handoff are redesigned locally. Upcoming,
past and undated editions appear once in their respective lists. Edition
overviews show dates, venue and the registration decision before artwork
on phones. A shared edition menu links to rules, judges, registration,
archived results and contact. The published registration decision governs
the external action. A changed policy suppresses the action and superseded
rules. Results records name their edition, date and document language.
Festival Day and Night follow the device preference without scripts.
Director approval and hosted WEB-FESTIVAL checks remain open.

All 90 public-page Chromium checks passed with JavaScript disabled. They
cover ET/EN/RU, both device appearances, 320–1920 px, scoped edition
navigation, artwork, the approved and retired handoff, changed policy and
archive-only results. Workspace tests, typecheck, lint, build and Prisma
generation, validation and format checks passed. The full disposable
PostgreSQL baseline passed, including live publication and expired handoff
checks. Hallmark source checks and Impeccable passed. The independent visual
review used Playwright recaptures. Documentation checks passed with ignored
Hallmark scratch files excluded. The target recheck matched local main at
`6ac0c66` and found no open PRs.

S20 content administration is redesigned locally. The Studio website and
each festival document lead with their saved draft, publication state and
section editor. Source, translation and preview use full language names.
Publication review names the document, exact saved revision, preview language
and public impact. Linked edition facts appear in preview. An edition opens
directly into its editor, and the festival index owns the create and copy
actions. The workspace prompts before leaving unsaved or unconfirmed work.
[CMS validation](docs/CONTENT_EDITOR_VALIDATION.md#s20-redesign-2026-12-02)
records local checks. Director acceptance and the two public release gates
remain open.

Step 6 of the [redesign queue](docs/roadmap/operations.md#app-redesign-delivery-order)
has started with the local F12 review. Saving now gives keyboard users a focus
handoff from the acknowledgement to Preview language and respects focus moved
while waiting. The phone and desktop render review covered private preview and
the exact-revision publication confirmation in Day and Night.
[F12 evidence](docs/CONTENT_EDITOR_VALIDATION.md#f12-local-acceptance-pass-2026-12-02).

The [local rehearsal runner](docs/CONTENT_EDITOR_VALIDATION.md#local-rehearsal-setup)
now opens the built editor and public sites on loopback with an isolated
PostgreSQL database, published ET/EN/RU fixtures and a linked festival edition.
Chromium verified that save, preview and cancel preserve the previous anonymous
view, while explicit publication updates it. The fixture was removed on exit.

The S04 sign-out and date-format changes are implemented locally. Ordinary sign-out
revokes the browser session across its tabs. A separate account-wide action ends
other devices and native sessions. Profile saves a numeric date order or automatic
formatting for event discovery and registration cutoffs, using the event's zone.
[ADR-033](docs/adr/033-browser-session-sign-out.md) records the session decision.
[Validation](docs/SESSION_SHELL_VALIDATION.md#browser-sign-out-and-personal-date-format-2026-12-02)
records checks and migration notes.

Local observability now provides request IDs and privacy-safe JSON logs for the
API, public sites and cohost. Request records carry status, duration and a fixed
failure classification where available. Database health probes have a response
deadline, and worker failures and mail retries have structured events. Hosted
collection and alerts remain open. [Health and operational logs](docs/STAGING.md#health-and-operational-logs).

**WEB-STUDIO local recovery rehearsal passed.** An isolated PostgreSQL 16 target
restored the database and upload snapshot. Verification covered 49 migrations,
published ET/EN/RU pages, the original public raster bytes and the newer private
draft. The rehearsal also surfaced and corrected startup on the public and
cohost listeners. [Procedure and evidence](docs/STAGING.md#studio-website-recovery-runbook).

**WEB-STUDIO staging packaging verified locally.** The Linux build installs all
six workspace projects in the frozen install layer and excludes local artifacts
and private music. Fresh Compose volumes passed the migration, workspace/guest
and published studio checks. The user deferred controlled CMS administrator
provisioning. [Staging evidence](docs/STAGING.md#container-build-inputs).

**P3-UX-CONTRACTS passed locally.** The scoped editor endpoint already supplies
the selected event's option IDs. Integration checks verify event/studio access,
setup denial, both approvals, locked options and the event-local date. The
contract now records the localized checkpoint statuses and who acts after each
receipt or correction. The focused and full PostgreSQL baselines, six
calendar/registration checks and 17 Chromium receipt, correction and recovery
cases passed.
[Registration and entry roadmap](docs/roadmap/registration.md#phase-3--registration-and-entry-data-foundations).

**P3-INDEXES verified locally.** Migration 50 adds four indexes for the
registration, roster, membership and judge reads. On the 120-event synthetic
fixture, the roster call fell from 2,467 to 14 shared buffers and the
representative registration queue from 206 to 34. Controller responses matched
before and after. Fresh and existing-data migration parity passed.
[Plans and rollout](docs/SCHEMA_SUITABILITY_AUDIT.md#entry-read-indexes-on-2026-12-03).

**P3-DATA-HYGIENE verified locally.** Studio archival now records
`STUDIO_ARCHIVED` and reconciles representative event access atomically. The
last qualifying studio removes the derived event role. Another qualifying studio
keeps it. Archived studios, dancers and their relationships remain retained, and
performance restore follows ADR-025. The API fixture verified history and role
preservation, cross-event access and rollback on audit failure. [Studio contract](docs/api/studios.md).

**Operational image cleanup delivered locally under P8-DELIVERY-HARDENING.**
Replacement commits the old key's cleanup job with the new reference and audit.
The worker retries failed unlinks and preserves keys still referenced by retained
rows. [Validation](docs/IMAGE_BOUNDARIES_VALIDATION.md#superseded-image-cleanup-on-2026-12-03).

**Lifecycle and scoring decision documentation is complete.** The documentation
roadmap links the accepted registration, queue, scoring, reconnect and private
results ADRs. Venue acceptance and public results remain separate decisions.

**Operational image staging verified locally.** New uploads reserve the key before
writing bytes. Cleanup removes expired staging paths first and the image update
consumes the exact reservation. Existing storage URLs continue to use the canonical
path. On the intended volume, verify hard-link support under `STORAGE_PATH`.
[Crash recovery evidence](docs/IMAGE_BOUNDARIES_VALIDATION.md#recoverable-upload-staging-on-2026-12-03).

**P9-TEST-SPEED cache inputs audited locally.** Turbo now tracks the web
build's Vite environment files, the API test's local dotenv file and the shared
TypeScript configuration. Prisma generation remains an explicit prerequisite.
A Vite environment-file change rebuilt the bundle with the new API URL, and a
repeat build reused it. [Cache input audit](docs/TESTING.md#turbo-cache-input-audit-2026-12-04).

**P9-TEST-SPEED cold measurement prepared locally.** A manual CI input gives the
workspace job a fresh pnpm store. Existing runs confirmed cache misses and hits
on different revisions. Collect the matched cold and warm pair after the input
is published. [Timing procedure](docs/TESTING.md#pnpm-store-timing).

**P9-TEST-SPEED migration fixture parallelism.** The baseline fixture map records
shared tables, triggers, documents and sweeps. The four schema-isolated
historical migration checks now run concurrently. Two paired local rounds
took 33–34 seconds in parallel and 52–61 seconds in sequence. The HTTP checks
still run in order. [Fixture dependencies and timing](docs/TESTING.md#baseline-fixture-dependencies).

**Content-only baseline measured.** The two runs passed in 27.14 and 28.18 s,
including 15.39 and 15.61 s outside the content checks. HTTP suites continue in
sequence. [Timing breakdown](docs/TESTING.md#content-only-baseline-timing-2026-12-10).
Hosted comparison remains open. Legacy file and token cleanup remains subject
to a retention decision under P8-DELIVERY-HARDENING.

**P3-STUDIO-NAMES delivered locally.** Independently owned studios can share a
display name in the same event. Migration 53 removes global name uniqueness.
Application review searches by name, location or studio reference, and entry
owner choices keep the exact studio ID. Full disposable PostgreSQL, migration
parity and 122 focused Chromium checks passed.
[Policy](docs/adr/034-studio-display-names.md) and [validation](docs/TESTING.md#studio-display-name-checks).

**P3-STUDIO-IDENTITY preparation delivered locally.** Shared roster edits must
honor every affected active event lock under [ADR-035](docs/adr/035-shared-roster-locks.md).
The aggregate preflight found no contradictory studio relationships in the
disposable local database. Migration 54 backfills only unregistered studios as
pending and preserves existing decisions. Private music rejects contradictory
legacy registrations. [Migration and access checks](docs/TESTING.md#studio-identity-preflight).

**P3-STUDIO-IDENTITY access and history slice delivered locally.** Applications,
entry workspaces, performance access, derived representative access and private
music now use the exact event registration.
Withdrawn and terminal performance and queue reads use the exact saved revision
for studio and participant evidence. Missing evidence is reported as unavailable.
[Performance contract](docs/api/performances.md) and [schedule contract](docs/api/schedule.md).

**P3-STUDIO-IDENTITY shared roster locks delivered locally.** Roster writes
check each affected active registration's locks in one transaction and advance
the affected enabled FINAL checkpoints. Entry context uses the same guard.
Exact current authority still controls the legacy route, and saved receipts
remain available to authorized callers. [Dancer contract](docs/api/dancers.md).

**P3-STUDIO-IDENTITY contract and key rehearsal recorded.** The studio profile
contract covers shared profile edits, organization decisions, archive and
retry acknowledgements. A disposable upgrade fixture verified the replacement
performance and invitation keys, preservation of retained records, and rollback
when an invitation lacks its exact registration. The local preflight reported
zero scope or missing-registration findings.
[Profile contract](docs/adr/036-versioned-studio-profile.md) and
[identity rehearsal](docs/TESTING.md#studio-identity-preflight).

**P3-STUDIO-IDENTITY profile commands implemented locally.** Migration 55 gives
profile changes, organization decisions and studio archive their own revision
and immutable operation receipts. Event review submits both revisions. Shared
profile writes honor applicable windows and competition locks. Studio notices
and audit history have a studio scope. S06 and S08 use the new commands and
preserve the operation on retry. [Local checks](docs/TESTING.md#versioned-studio-profile-checks-2026-12-10).

**P3-STUDIO-IDENTITY cutover rehearsal updated.** The verified local Compose
database has 48 migrations, one pending studio and zero relationship findings.
The migration 55 upgrade fixture flags a retained studio invitation that
satisfies the legacy key but lacks the exact registration. The candidate refuses
it, then preserves studio command receipts, review and delivery history and a
checkpoint receipt after clearing the synthetic blocker. The candidate changes
roll back. Fresh and upgrade parity and the full migration 55 API baseline
passed. [Audit and rehearsal](docs/TESTING.md#studio-identity-preflight).

**P3-STUDIO-IDENTITY event-scoped roster implemented locally.** S09 and its
entry and application links carry the selected event into the roster API.
Each roster request requires the exact registration, including administrator
requests. Shared locks and saved operation receipts still apply.
[Dancer contract](docs/api/dancers.md) and
[local checks](docs/TESTING.md#event-scoped-roster-verification-2026-12-10).

**P3-STUDIO-IDENTITY image access implemented locally.** Dancer photo uploads
and downloads carry an explicit event ID and require the dancer's exact studio
registration. Representative logo changes follow studio management authority
and the edit stage of every active registration. Logo replacement is audited
against the studio. The legacy event agreement still limits event-scoped
authority until cutover. [Image contract](docs/api/images.md) and
[local checks](docs/TESTING.md#studio-identity-image-verification-2026-12-11).

**P3-STUDIO-IDENTITY profile and contact contract prepared locally.** Studio
profiles carry event IDs in registration summaries. A representative's contact
update uses the agreed registration's event and requires that registration to
exist. Global administrators can correct active member contacts by studio ID.
[Studio contract](docs/api/studios.md) and
[local checks](docs/TESTING.md#studio-profile-and-contact-verification-2026-12-11).

**Next major development action.** Run the read-only relationship audit on the
intended deployment when its target is verified. Complete the linked
[application checks](docs/TESTING.md#application-cutover-checks) with the matching
API/web revision and replacement schema before dropping `Studio.eventId`.
P5-REUSE follows that cutover.
[P3-STUDIO-IDENTITY](docs/roadmap/registration.md#phase-3--registration-and-entry-data-foundations).

**Next release action.** Once hosting ownership and access are authorized,
identify the protected WEB-STUDIO staging target under
[P9-DEPLOY and P9-RECOVERY](docs/roadmap/operations.md#phase-9--expanded-quality-and-production-operations).
Record backup and retention settings and repeat the restore on that target.
The user deferred manual testing. Keep the
[director rehearsal](docs/CONTENT_EDITOR_VALIDATION.md#director-rehearsal),
cross-role acceptance and venue rehearsal open for their release gates.

Local sign-in returned HTTP 500 while the development PostgreSQL service was
down. Starting Docker Desktop restored the existing database. Verified API
health and real organizer sign-in through the local Vite preview. Two focused
UX runs passed 50 and 63 Chromium scenarios across the current workflows.
That earlier validation used main at `1f852e6`.

Earlier Material Studio and Backstage rollout evidence covered all 490 Chromium scenarios
across the broad run and a focused rerun. The broad run passed 475 cases. The
one-worker rerun passed all 16 foundation and discovery cases after updating
the old button-color assertion. It included the three timed-out discovery cases
and the closed-application label check. Rendered festival artwork checks passed
in ET/EN/RU at 320–1920 px. Workspace tests, typecheck, lint, build and Prisma
generation, validation and format checks passed. Documentation checks pass
with ignored Hallmark scratch files excluded. Cached main and origin/main match
at `8635ad4`. Remote freshness and open PRs could not be verified from this
environment.

The sign-in regression reproduced the organizer landing before the fix and now
passes. The broader Chromium run passed 107 of 109 cases. Two CMS tests still
used the old always-visible phone navigation. After updating them to open the
menu, all 20 focused checks passed, including both CMS cases, sign-in, and
ET/EN/RU views at 320–1440 px. Workspace tests, typecheck, lint, build and the
Hallmark source sweep passed. Rendered review used Playwright captures.

The discovery and shell/setup Chromium suites passed all 49 cases. The five
discovery cases passed again after the focus and locality display changes, with
ET/EN/RU captures at 320–1440 px. Workspace tests, typecheck, lint and build pass.
Hallmark's source sweep passes. Its browser launch timed out, so the rendered
review used Chromium captures from the repository tests.

**Upcoming operational task: P6-RECOVERY venue rehearsal.** Use the [live rehearsal runbook](docs/LIVE_REHEARSAL.md)
to name the stage lead and devices, confirm the rehearsal environment and contact
method, and decide whether to approve a manual continuation procedure. Measure
venue health and score/queue propagation, then rehearse F07–F09 with the intended
devices. S14 and S15 now show localized interruption instructions through the
next verified server read under [ADR-031](docs/adr/031-live-scoring-reconnect.md).
P6-RECOVERY, P6-UI-LIVE and M5 retain their venue and human acceptance gates.

The local rehearsal preparation addressed two gaps in S13–S15. A confirmed S13
source conflict clears the old preview and requires explicit comparison before
another confirmation. A confirmed S14/S15 access loss clears the pending action
and protected tab state, even if the role later returns. Same-account sign-in
recovery retains the exact operation. The [runbook](docs/LIVE_REHEARSAL.md)
adds those observations to the two-tab and assignment-change exercises.
All 48 focused Chromium cases passed. The comparison button label was shortened
after Hallmark found wrapping at 320 px. The affected cases and Hallmark static
and rendered checks passed on recapture. Workspace tests, typecheck, lint, build,
Prisma generation/validation/format and the full disposable API baseline passed.
The full Chromium run passed 486 of 488 cases. Two S13 cases loaded selectors
for the previous comparison label. All 21 S13 cases passed in a fresh run with
the final label and selectors. The documentation check passed for 169 Markdown
files with the pre-existing ignored PR-draft link excluded.

Rehearsal preparation on 2026-11-23 passed all 25 affected moderator and judge
Chromium cases in ET/EN/RU at 320–1920 px. The finish review elevated the outage
status with the shared warning treatment. Hallmark static and rendered checks
passed after recapture. The full browser run passed 478 cases, and the seven
organizer discovery and role-navigation timeouts all passed in a one-worker rerun.
Workspace tests, typecheck, lint, build and Prisma generation, validation and
format checks passed. The standard disposable `test:entry-foundations` run
passed, including live schedule scope and exact scoring recovery, after earlier
startup and migration timeouts under concurrent validation. The Markdown checker
has the existing ignored `.hallmark/pr-body.md` link failure. All repository
documents pass with that file excluded.

The user directed results to stay private on 2026-11-23.
[ADR-032](docs/adr/032-private-results.md) and migration 48 complete P7-CALCULATE
locally and add source-pinned private S16 finalization. The organizer
reviews category/age/format ranks and outstanding sheets, saves a calculation
and confirms the selected revision. P7-PUBLISH, P7-EXPORT and the public portion
of S16 remain open. Resume public work after an agreed release and correction
policy. The venue rehearsal remains open for M5.

S16 browser verification covered ET/EN/RU at 320–1920 px, focus return,
session recovery and exact receipt reconciliation. The full browser run
passed 483 cases and flagged two. The updated event-setup navigation assertion
and the performance-register case interrupted by a loopback connection error
both passed on rerun. Hallmark static and rendered checks found no open issues.
Migration 48 passed fresh, existing-data upgrade and catalog parity checks.
The full disposable API baseline passed, including grouped golden results,
frozen-source reproduction, scope, stale and repeated commands, and audit
rollback. Workspace tests, typecheck, lint, build, Prisma generation, validation
and format checks passed. The documentation checker passes with only the
pre-existing ignored `.hallmark/pr-body.md` broken link excluded.

PR #12 CI repair (2026-11-21): the failed Workspace check was S20's delayed
preview/document-switch browser case. Private preview results now retain their
document/revision identity; request cleanup runs at the document commit. The
regression waits for the intercepted request, committed destination and released
response, covers late success/error, and requires a fresh destination preview
before publishing. Local checks pass: 20 delayed-response stress cases, all 441
browser cases, workspace tests/typecheck/lint/build and Prisma checks. The standard
documentation check retains its pre-existing ignored scratch-link failure; all
162 repository documents pass with that scratch directory excluded. PR #12 is
already merged; the repair is included in PR #13, which owns hosted validation. This focused
correction does not change the queue below.

PR #13 target integration (2026-11-21): merged main at `6515dfd`
into the existing scoring/CI-repair branch without rewriting history. The target tree is
identical to the branch's earlier schedule commit `f06194f`; all 24 conflicts
resolve to the current branch's source. The resolved tree before this status
update exactly matches `171734b`, preserving migrations 46/47, scoring and the
CMS fix. Integration revalidation passes: all 67 CMS/schedule/scoring browser
cases, workspace tests/typecheck/lint/build and Prisma validation/format checks.
The prior full 441-case browser run remains source-identical; it is not counted
as a new full run. Repository documentation and whitespace checks pass with ignored
scratch excluded; the standard checker still encounters the existing scratch link.
The user authorized completing and publishing the merge after automatic approval
review requested explicit Git authorization. Hosted validation belongs to PR #13;
no phase or release gate changes.

The user accepted the recommended [scoring policy](docs/SCORING_MODEL_DECISIONS.md)
on 2026-11-21. [ADR-004](docs/adr/004-exact-scoring.md), additive migration 47 and
[the scoring contract](docs/api/scoring.md) implement exact rubric versions,
frozen per-performance panels/sheets, submission locks, reasoned correction and
private reproducible calculations. The organizer rubric/category/panel workbench
includes ET/EN/RU, source-bound preview and exact-operation recovery.
[Evidence](docs/SCORING_VALIDATION.md) records local completion of
P6-SCORING-MODEL/P6-TEMPLATES: full API/migration/workspace checks, 440 full browser
cases, 23 affected cases and clean Hallmark static/rendered review. S14, P7 and
the venue and M5 release gates remain open.
The user accepted the recommended [live policy](docs/LIVE_MODEL_DECISIONS.md) on
2026-11-21. [ADR-030](docs/adr/030-session-queues.md), migration 46 and the
[schedule contract](docs/api/schedule.md) implement explicit stages/sessions,
revisioned queues and organizer scheduling with source-bound preview/confirmation.
[Validation](docs/SCHEDULE_VALIDATION.md) records completed local delivery of
P6-LIVE-MODEL and P6-SCHEDULE/S13: full workspace/API/migration checks, 417 full
browser checks and the final 20-case S13 recovery/filter rerun pass. START/ADVANCE,
LIVE entry and finalization now consume ADR-004 readiness/completeness rather
than an unimplemented constant gate. A reasoned admin advance override never
makes missing sheets complete. Event setup now initiates LIVE after explicit
confirmation and server readiness checks. S16 now owns private finalization.
Local M3/M4 prerequisites are available; human/hosted release and M3/M5 remain open.

[Submission evidence](docs/SUBMISSION_VALIDATION.md) records the field-linked
checklist, independent music notices, source-pinned confirmations, durable receipts,
scoped correction and exact-operation/session/navigation recovery. Final workspace,
full disposable API baseline and 40 affected browser checks pass; preserved
documentation scratch-link and CRLF-only format-check limits are explicit.

P8-MEDIA and P5-MUSIC/S11 are delivered locally with organizer policy, private
content validation/staging, atomic replacement, exact-operation recovery,
current-version playback and reasoned music acceptance/correction. [Evidence](docs/MUSIC_DELIVERY_VALIDATION.md)
records migration 45, disposable API/migration checks, 20 focused localized music
browser cases and the complete browser run plus one interrupted-case rerun.
Actual event policy, production volume and human/hosted release evidence remain
open. The repository documentation checker has one pre-existing ignored PR
scratch-link failure; task-owned documentation links are valid.

P5-APPLICATION-ESTIMATES with owning S06/S08 and P3-MUSIC-MODEL are delivered
locally. [Evidence](docs/APPLICATION_ESTIMATES_MUSIC_VALIDATION.md) records actual
event-day counts, revisioned adjustments/review/recovery, private music metadata
and isolated migration/API/browser checks. Estimates never change approvals or
create entries; the model adds no premature upload/playback controls.

The coordinated local P9-WIX-TRANSITION `/app`/legacy-link integration and
P5-ENTRIES with owning S09/S10 are delivered. [Validation and limits](docs/ENTRY_WORKSPACE_VALIDATION.md)
record routing, roster/draft/participant UI, retry/concurrency and isolated
migration/API/browser checks. Existing S20 and organizer entry review are reused.
Representative submission is delivered locally; entry and music workflows retain external release gates.

P9-WIX-TRANSITION was retired on 2026-12-11. The festival site launches
independently of Wix inventory, migration or redirects.
No deployment, DNS, cookie-scope change or cancellation is authorized. Public
websites retain independent release gates and do not depend on finishing M3/M5.

## Product delivery goal

One organization, two public experiences, one shared administration workspace:

| Area | Target | Scope |
| --- | --- | --- |
| Studio website | neposedo.ee | Lightweight studio introduction, classes and joining/contact information. Updates are optional. |
| Dance Express website | fest.neposedo.ee | Homepage for the director's chosen edition, with rules, judges, venue, registration and contact. Preserve verified historical links. |
| Private workspace | fest.neposedo.ee/app initially | Dance Express dashboard and role-specific tasks for the director's chosen workspace edition, plus shared content administration. |

These are target addresses, not verified DNS or hosted services. The private
`/app` base is implemented and rehearsed locally.
Neposedõ has two teachers and runs Dance Express about once a year. The director
can prepare the next edition privately and switch public and workspace defaults
independently. The first live run targets applications through private results
review. A browsable Past editions page and public calculated scores follow
separately. [Scope](docs/PRODUCT_SCOPE.md) owns audience, content and exclusions.

## Current state

Source, session scheduling, scoring and private results reviewed locally on 2026-11-23. Older reports retain
their dates; no hosted or application-database state is inferred.

- S15 is complete locally. `/app/judge` links to a private own-sheet workspace
  with frozen rubrics, localized exact input, server-confirmed lock and corrections.
  ADR-031 keeps unsaved drafts in the tab, reads exact receipts before retry and
  protects the selected performance during stage or connection changes. Main and
  `origin/main` matched at `5ef6e75`, including merged PR #13. No open PR or older
  branch needed integration for S15. [Validation](docs/JUDGE_VALIDATION.md).
- S14 is complete locally with the moderator/organizer console, current/next queue and
  frozen-panel acknowledgement counts, reasoned exceptions and a last-read
  handoff. The moderator and judge share the live connection policy. The
  moderator compares an exact receipt with current server state before retrying.
  Venue measurement, approval of any manual continuation and human rehearsal
  remain open under P6-RECOVERY. [Validation](docs/MODERATOR_VALIDATION.md).
- Integration review on 2026-11-21: fetched origin/main 6515dfd includes schedule
  PR #12 and has an identical tree to current branch HEAD f06194f. There are no
  open PRs; the current schedule tip and two older implementation tips are
  patch-equivalent to merged work, with no code integration needed. No merge,
  branch/history change, commit or push was performed in this continuation.
  The scoring policy was accepted before implementation. Existing proposal edits
  were preserved/extended; application-database state was not inspected or changed.
- Earlier integration base: main cd5c7a5 includes submission PR #11, private-music PR #10, estimate/music-model PR #9,
  workspace/entry PR #8,
  public consumers and CMS PRs #6/#7. At that earlier validation, fetched origin/main matched
  HEAD. No open PR overlapped that work; the two old implementation
  branches are patch-equivalent to PRs #10/#11, with no integration needed.
  No original CMS work is duplicated. Publication requires the canonical-policy fingerprint from
  private preview; document changes invalidate review/confirmation state. The
  validated follow-up is retained without a new branch/history/publication action.
  [Evidence](docs/CONTENT_EDITOR_VALIDATION.md#continuation-and-revalidation-2026-11-17)
  separates fresh local checks from the original PR's dated evidence. No deployment
  or application-database mutation is part of the Git publication workflow.
- Auth/session/locale, controlled staff invitations/offboarding, organizer event
  setup and independent application/review workflows are delivered locally.
  [Review evidence](docs/APPLICATION_REVIEW_VALIDATION.md) and owning roadmaps
  retain exact scope; M1–M5 external release gates remain open.
- P6-LIVE-MODEL and P6-SCHEDULE/S13 are complete locally under ADR-030. Explicit
  session queues, eligible entry snapshots, dancer/stage timing checks, atomic
  moves, immutable acknowledgements and current moderator authority are tested.
  Organizer UI retains drafts through stale/uncertain/session recovery; print
  references all acknowledged queues. ADR-004 supplies backend scoring readiness.
  Venue, human and hosted release remain open. The canonical docs checker retains one pre-existing
  ignored PR scratch-link failure; repository docs pass when that scratch is excluded.
- P6-SCORING-MODEL/P6-TEMPLATES are complete locally under ADR-004. Rubric/category
  versions, exact values, frozen panels/sheets, submission locks, reasoned
  correction/deductions/disqualification, private reproducible calculations and
  the ET/EN/RU organizer workbench are validated. LIVE entry rechecks current queue
  eligibility; normal advance/finalization require complete sheets, and reasoned
  admin overrides never fabricate completeness. [Evidence](docs/SCORING_VALIDATION.md).
  P6-RECOVERY venue work, P7 and release gates remain open.
- P3-PERFORMANCE-OWNER/CONSTRAINTS/HISTORY/CALENDAR-DATES/ENTRIES and
  P4-ENTRY-CONFIG are complete locally. Explicit immutable ownership, nullable
  unscheduled drafts, saved revisions, studio-wide BASIC/FINAL checkpoints,
  any-older percentage eligibility, withdrawal/restore/resubmission and organizer
  configuration/review/recovery are retained. [ADR-025](docs/adr/025-entry-submission-lifecycle.md),
  [recovery evidence](docs/ENTRY_RECOVERY_VALIDATION.md) and
  [checkpoint evidence](docs/ENTRY_CHECKPOINT_VALIDATION.md) own policy/results.
- P5-ENTRIES and owning representative S09/S10 are complete locally: scoped roster
  create/edit/archive, unscheduled saved drafts, options/participants, withdrawal/
  restore and retained network/session/stale-edit recovery. Migration 42 adds
  dancer revisions and immutable retry receipts. [Evidence](docs/ENTRY_WORKSPACE_VALIDATION.md).
  S11 music and S12 submission are now delivered; P5-UI-ENTRIES is complete locally.
  P5-APPLICATION-ESTIMATES now supplies initial and adjusted actual-day planning
  counts plus S06/S08 reasoned organizer review/history. P3-MUSIC-MODEL defines
  application-owned tracks, immutable versions/receipts and separate confirmation/
  acceptance. [Evidence](docs/APPLICATION_ESTIMATES_MUSIC_VALIDATION.md).
  P8-MEDIA/P5-MUSIC now supply explicit revisioned limits/windows, private local
  staging/cleanup/current-version delivery and S11 plus organizer review under
  ADR-029. Commit-time eligibility/session/admin checks cover in-flight revocation.
  P5-SUBMISSION supplies field-linked blockers, independent music notices, current
  server availability, source-pinned commands, focused receipts and scoped
  correction/resubmission. [Evidence](docs/SUBMISSION_VALIDATION.md) records final
  validation and known check limits. Approval, entry review and music acceptance
  stay separate. Session scheduling is delivered locally; scoring/results
  and venue operation retain their Phase 6–7 decision/release gates.
- P4-PUBLIC-MODEL's design prerequisite and P4-PUBLIC-EDITOR implementation are
  locally complete and retained. The [CMS contract](docs/api/content.md) owns `/app/content` editing,
  immutable revisions/receipts, rights-gated normalized rasters/cleanup and explicit
  published JSON. P4-STUDIO-PAGES/P4-PUBLIC-PAGES now supply isolated public HTML
  consumers and live metadata/sitemaps. The coordinated `/app`/legacy identity-link
  transition and opt-in loopback festival cohost are implemented and rehearsed;
  production ingress and cutover remain unverified external work.
  Existing event/judge/image authentication remains required. Verify published
  contacts, rights and attribution for selected content before release. Public raster cleanup is independent of private music.
- The repository contains **57 migrations**. Migrations 56 and 57 add the independent
  workspace and homepage edition selections. Migration 55 adds studio revisions,
  immutable command receipts and studio-owned review notices. Migration 48 adds immutable private
  result revisions and event-local finalization without reclassifying terminal
  events. Migration 47 adds immutable exact
  rubric/sheet/operation/calculation history with relational ownership and retained
  calculation inputs. Legacy Float scores are unchanged. Migration 46 adds explicit session
  queues and immutable schedule acknowledgements; no legacy order/history is
  rewritten. Browser/integration limits are in the schedule evidence above. Migration 43 adds immutable
  application estimates; migration 44 adds private music metadata, exact-owner
  relations and immutable version/operation history. Migration 45 adds explicit
  music policy, correction windows, staging and immutable audit extensions. Migration 42's dancer
  receipts and earlier CMS/audit corrections remain intact.
  During the 2026-11-24 local walkthrough, an event setup save returned an
  unconfirmed result and the database still held the previous details. The local
  development database was at migration 39. Applied migrations 40–48 with
  `pnpm db:migrate` and verified all 48 with `prisma migrate status`. The retry
  succeeded. The saved event details advanced the revision once and recorded one
  update audit entry.
- The full Hallmark redesign direction remains active. Bounded Cobalt organizer
  work is recorded in [DESIGN](DESIGN.md); technical test completion is not human
  visual approval of either public site or the complete workspace.
- During the 2026-11-24 local rehearsal walkthrough, the user found the organizer
  workspace and event setup flow (S05) very unintuitive and called for a full UI
  rebuild. [P9-UI-REDESIGN](docs/roadmap/operations.md#phase-9--expanded-quality-and-production-operations)
  tracks the rebuild and the feedback on location, time zone, registration and
  description controls, event artwork, save confirmation and the setup sidebar.
  It also records that the studio representative saw “Access denied” immediately
  after signing in and found the event list and detail pages unintuitive. The
  discovery rebuild covers the application action, visible fields and local date
  presentation. Local redesign implementation is delivered and human acceptance
  remains open.
- External blockers remain intended-target assignment provenance, real staging
  inbox delivery, hosted CI/ingress/shared limits, deploy/rollback/restore,
  observability and delivered-scope human ET/EN/RU/assistive review. Public launches
  consume their own subset; email-dependent account flows still require real mail.

The preceding long checkpoint and branch/validation narratives are preserved in
[the 2026-11-14 snapshot](docs/history/checkpoint-2026-11-14.md).
[Development history](docs/DEVELOPMENT_HISTORY.md) routes older evidence;
[the documentation audit](docs/DOCUMENTATION_AUDIT.md#product-replan-2026-11-16)
records this review and its limits. Development data is disposable only under the
[verified-target policy](AGENTS.md#development-database-policy).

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
| Domain/model decisions | Dependent behavior/schema changes | P4-PUBLIC-MODEL/ADR-026 design is complete for CMS/edition/publication/URL/storage; implementation must enforce it. Existing registration/entry/staff ADRs remain; live/scoring require their own decisions. |
| Intended-target deployment safety | Retained/hosted migration/deployment and event deletion | P2-SCOPE-DEPLOY, verified target/provenance, backups and coordinated rollout remain mandatory where consumed. Disposable local policy does not cover other targets. |
| External workflow release | Exposing each released workflow | Require its implementation, hosted CI/ingress/observability/deploy/restore and human language/assistive checks. Real mail is required for released verification/invitation/recovery flows. |
| Public publication | Anonymous content/assets/results | Explicit published DTOs/assets/revisions, private previews and cache/unpublish rules; no private participant data or scoring drafts. Content publication never changes event stage or approvals. |

Public websites need no visitor login. Shared administration does not grant
public access to protected APIs or staff access to unrelated tasks. A limited
public-site launch may link to the approved existing registration/contact method;
it must not promise unfinished application/scoring functions. Deployment/domain
changes and cancelling Wix require explicit authorization after reviewable checks.

## Implementation order

Select the first actionable unchecked task by default. Studio-site content
approval and release preparation run independently of the Dance Express changes.
Existing local completion and release evidence retain their scope.

| Order | Task | Dependencies / outcome |
| --- | --- | --- |
| 1 | P4-DANCE-EXPRESS-HOME — complete locally | Independent public homepage selection, published edition handoff, general fallback and retained edition links. |
| 2 | P9-UI-REDESIGN — workspace defaults implemented locally | Director dashboard and edition selection, exact studio application/entry and staff task landings. Human acceptance remains open. |
| 3 | P4-PUBLIC-EDITOR — complete locally | Shared CMS and S20/F12 delivered; validation/release limits above |
| 4 | P4-STUDIO-PAGES — local consumer complete | Isolated request-rendered studio site; WEB-STUDIO still requires its own integration/material/hosted/human gates |
| 5 | P4-PUBLIC-PAGES — local consumer complete | Isolated portal, edition rules/judges, historical links and registration handoff; WEB-FESTIVAL remains unreleased |
| 6 | P9-BROWSER — next local step | Verify keyboard navigation to Retry and application error links. P9-WIX-TRANSITION is outside scope. |
| 7 | P5-ENTRIES with P5-UI-ENTRIES S09/S10 — complete locally | Scoped roster and saved entry/participant drafts with recovery; S11/S12 are now complete locally in their owning slices |
| 8 | P5-APPLICATION-ESTIMATES with S06/S08 — complete locally | Actual-day planning counts, revisioned owner adjustments and reasoned organizer correction; preserve M2 approvals |
| 9 | P3-MUSIC-MODEL/P8-MEDIA/P5-MUSIC/P5-SUBMISSION — complete locally | Private music and S11/organizer review plus S12 checklist, receipts and scoped correction delivered; M3 release gates remain open |
| 10 | P6-LIVE-MODEL/P6-SCHEDULE with S13 and P6-SCORING-MODEL/TEMPLATES — complete locally | ADR-030/004 queues, exact scoring and organizer rubric/panel setup pass full local checks |
| 11 | P6-JUDGE/S15 and judge-side P6-RECOVERY — complete locally | Own exact rubric and acknowledged scoring; ADR-031 owns read-first recovery |
| 12 | P6-MODERATOR/S14 — complete locally | Scoped queue and frozen-panel counts, acknowledged controls and reasoned exceptions |
| 13 | P7-CALCULATE and private S16 finalization — complete locally | ADR-032 consumes frozen submitted sheets and finalizes one reviewed revision with atomic event state. |
| 14 | P6-RECOVERY — local preparation delivered, venue acceptance open | Rehearse F07–F09 on the intended devices and network as part of the end-to-end Dance Express run. |
| 15 | Past editions and P7-PUBLISH / P7-EXPORT — deferred | Confirm public score content and correction policy before publishing new scores. |

When external domain/hosting/content access blocks cutover, keep that gate open
and continue the first actionable local participant task; do not wait on accounts
or bypass release criteria. P4-STUDIO-PAGES and P4-PUBLIC-PAGES share model/editor
prerequisites but each has independent acceptance. P4-STAFF remains locally
complete; future member/reuse work retains its own policy and identity gates.
P3-STUDIO-NAMES is complete locally. P3-STUDIO-IDENTITY precedes cross-event
shared-roster reuse under P5-REUSE. Phase 3 stays open.

Attach existing authorization/audit, ET/EN/RU, component/browser/recovery and
rendered/Hallmark acceptance to each slice. Cross-cutting UI/QA tasks are
acceptance owners, not duplicate queue slots or a reason to finish future screens.
Do not count execution subdivisions as separate existing tasks when asked for the
next N tasks. New prerequisites/overlap require an explicit justified queue update.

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
