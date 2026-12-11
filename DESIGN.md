# Design: Dance competition operations

## Selected direction

### Implementation pilot

The private workspace now uses a compact top bar with assignment-based
navigation, quiet language and appearance disclosures, warm neutral Day
surfaces, and 8px Material action corners. Night darkens the document and
workspace surfaces with warm stage colors. The sign-in form places password
visibility in the field and keeps recovery adjacent to the form.

The header shows the current language by name. Appearance explains
**Venue-aware** and **Match device** in the disclosure, with a check for the
selected preference. Language, Appearance and Account use the same quiet
trigger style.

The organizer dashboard opens on Dance Express. The selected edition shows the
event stage, date and venue beside the next task and pending review links. The
edition selector sits below that task. Other event records open from private
management and keep their live-first order. The event name opens the overview.
The desktop rail and phone's Manage event panel show the selected event and a
link back to Dance Express. The phone control opens the panel over the page and
keeps the scroll position. The rail groups Event, Registration and Competition.

The live console pairs current and next performance with the queue controls.
Later performances are available in a disclosure. The judge sheet keeps the
current performance, save status and first score together and gives optional
comments their own disclosure. Recovery instructions stay near the affected
controls and the live handoff prints on a light surface.

Application review keeps its filters beside the queue and leads the selected
studio with the relevant decision. Wide screens keep the queue in view. Phones
show a focused detail with a link back to the same filters. Two individually
labeled saves keep organization verification and event acceptance distinct.
My applications surfaces a saved draft or the next action for a submitted
record. Applicant status shows both approvals, the relevant action and the
organizer's contact. Estimates, studio details and history follow.

The studio entry workspace keeps the application, roster, music and checkpoints
within reach of the entry list. The roster opens a focused editor on phones and
pairs the editor with the searchable list on desktop. Archive has a separate
confirmation. The entry editor places category, age and format together and
keeps participant selection in a labeled list. Music leads with the saved file
and its status, followed by the upload limits and native chooser. Checkpoints
put the selected stage, blockers and lock scope before confirmation, with
music and saved history below. Music opened from Final details returns there.

The schedule puts stage and session selection before the queue and its review
action. Same-named sessions show their stage and start time. Stage creation,
session settings and the saved revision sit alongside
the queue on desktop and below it on phones. Preview shows event-wide projected
times for the source revision. Acknowledgement and print use the saved schedule.

Scoring provides shortcuts to rubric versions, category rubrics and session
panels. The rubric groups exact range and weight inputs with named language
disclosures. Session summaries show the selected judge count. The preview pairs
the source revision and proposed assignments, while the saved setup has its own
readiness and operation history.

Private results put the calculation and group selectors before the ranking
table. The sign-off panel pairs readiness and outstanding checks with either
Save calculation or Review finalization. Open finalization shows the saved
revision, timestamp, group count and complete scoring above that revision's
ranks. Recovery actions sit with the server response they resolve.

Event staff leads with access assignments. The invitation form sits alongside
the assignment table on desktop and follows the assignment list on phones.
Pending invitations and history have separate sections. Revoke and remove
confirm the person, event and role. All invitations links back to event
staff. The acceptance page keeps the invited email, event and role visible
through account switching and offers the assigned workspace after verification.

The public studio pairs a midnight teal stage with a flame orange action,
a three-stroke mark and locally hosted Oswald headings. The homepage leads
to Find a class. A published studio photo replaces the decorative dancer
artwork when available. Put the photograph above the text on phones and
alongside it on wide screens. The timetable below uses published class names, times and
locations. The full timetable groups slots by weekday and links back to each
class. Joining puts the studio's published contact details beside its guidance.
Public studio pages follow the device's Day or Night preference through CSS.

The festival portal leads with current and upcoming editions and gives past
and undated editions their own lists. The edition overview puts dates, venue,
registration and rules ahead of artwork on phones. One navigation connects
the edition's sections. Registration shows the approved action and the
published organizer contacts. The results archive lists each document with
its edition, date and language. The public festival follows the device's Day
or Night preference and uses the published edition accent in both modes.

Website content leads with the selected document and its saved and published
revisions. The section editor puts Save draft beside the draft status. The
publication panel follows the editor on phones and sits beside it on wider
screens. Preview opens the saved revision in the chosen language and shows
the competition facts used in review. Confirmation names the document,
revision, language and public impact. History, media rights and edition
settings are available below the editing and publication controls.

### Previous implementation

On 2026-11-25 the user chose Material Studio as the base with parts of
Backstage, then rejected the rendered implementation. The
[app-wide UX audit](docs/UX_REDESIGN_PLAN.md) sets the proposed corrections.
The local baseline uses light indigo surfaces, a desktop organizer rail,
and filled, tonal, outlined and text actions. Mobile navigation keeps the
compact disclosure. A system sans-serif stack covers Latin and Cyrillic.

The live console and judge sheet use charcoal surfaces, amber actions and a
prominent current-performance identity. Queue, completion and connection
states keep separate text labels. The printable stage handoff uses light
paper styles. The public studio keeps its dark stage in both appearances. Festival
homepages use a dark opening when the edition has published artwork.

The [web foundation](apps/web/src/index.css) defines the shared controls.
The [workspace CSS](apps/web/src/components/layouts/workspace.css) owns layout.
The [stage colors](apps/web/src/components/layouts/workspace-tokens.css) now
map to the workspace Night setting. [Public styles](packages/public-site/src/site.css)
carry the earlier action hierarchy into the server-rendered pages.

## Prior implementation baseline

Implementation baseline for the P4-CORE organizer/event slice, selected with
Hallmark on 2026-11-10. This establishes a reusable direction; it is not human
visual approval or completion of P9-UI-REDESIGN. The required scope and functional
constraints remain in [the design system](docs/DESIGN_SYSTEM.md).

### Initial event discovery and shell pass

The first P9-UI-REDESIGN slice (2026-11-24) uses Hallmark's Broadside direction
for S01/S02. A warm paper surface, ink rules and a restrained vermilion action
frame an event notice with its name, dates and location together. Serif titles
use the local Georgia stack. Controls and body text use the application stack.
The detail page puts application availability, deadline and action together.
Exact times and organizer contact can be opened when needed. Event artwork uses
the image configured by the organizer when present.

The shared shell, Home, sign-in and account profile now use the same paper, ink
and action tokens. The wordmark and account tools occupy the top row, with
authorized destinations grouped below. The phone menu collapses into a keyboard
operable disclosure. Sign-in puts account help beside the form on desktop and
below it on phones. The profile groups identity, access and language settings.
Other workflows still use the Cobalt layouts described below while their
replacement screens are developed.

### Cobalt system

- Genre: modern-minimal. Shape: app screens, no marketing hero.
- Theme: Cobalt, selected from the three-theme Hallmark deal after inspecting its
  reference alongside Broadside and Dusk.
- Material: cool paper, graphite, ruled facts, precise control edges, one cobalt
  action. The organizer's registration readiness is the signature, not artwork.
- Typography: local system-ui/Segoe UI with Latin/Cyrillic fallback. No new remote
  font dependency; titles and controls share this operational family.
- Layout: readiness and lifecycle rail beside the editor on desktop; sequential
  regions on phones. Event discovery uses a date/name/action index; event details
  use a fact sheet with a real image only when available.

### Tokens and controls

P6-TEMPLATES extends this system to an ordered rubric ledger with immutable
versions, exact range/step/weight inputs, native locale disclosures, category
selection and session-panel controls. Saved configuration and the proposed preview
have distinct readiness states; uncertain requests retain their UUID/body until
receipt or explicit comparison. Inactive panel members remain removable without
editing started sheets. No palette, shell, font or imagery change is introduced.

[Scoped tokens](apps/web/src/features/events/design/tokens.css) own this slice.
[Scoped foundations](apps/web/src/features/events/design/base.css) and
[composition](apps/web/src/pages/events/event-setup.css) consume them.

Paper, graphite, ink, muted text, rule, accent, focus and semantic feedback roles
are tokens. Spacing uses the shared scale and the named page/column/row tokens.
Controls have a 44px minimum hit area, 6px fallback corners, a restrained key edge,
instant focus rings, native disabled states and acknowledged inline outcomes.
Required boundaries maintain 3:1 contrast and text maintains 4.5:1.

### Motion and content

Motion is limited to short control feedback and is removed for reduced motion.
No decorative animation, invented statistics, logo, stock photo or proof is used.
Authored descriptions use explicit source language and labeled fallback, with
plain-text rendering and actual HTML lang. UI copy remains ET/EN/RU.

### Adoption

S16 uses the Cobalt system for a private ranking table and completeness review.
Native URL-selected group and revision controls share one responsive ledger.
Ties, zero, pending sheets and excluded entries have distinct text and number
presentation. Finalization opens an inline, keyboard-focused confirmation for
the saved revision. The exact-operation recovery state stays beside the current
server read. There are no image slots.

S14 uses the locked Cobalt system for an assigned-session queue ledger.
Stage and session, current performance and frozen-panel completion are the
primary operational facts. The next performance is visible on all widths and
up to three further positions appear on wider screens. Live controls precede
exceptions, whose inline review keeps the target and reason together. A
separate connection region shows the last read and keeps writes disabled
through uncertain outcomes. The print handoff carries the acknowledged
session facts and read time. The design uses real product fields, synthetic
fixtures for verification and no image slots.

S15 extends Cobalt to a judge's assigned-sheet ledger. The current performance
and stage sit ahead of the connection controls on phones. A ruled frozen rubric
uses exact native inputs, stable text feedback and a separate lock confirmation.
Local, acknowledged and changed revisions stay visible through read-only
connection recovery. The sheet comparison retains the local values and comments
as entered. There are no material slots. The existing shell supplies the main
landmark and account navigation. Human language and assistive review remain
release gates.

S14 and S15 surface the localized pause-and-verify instructions inside their
connection status regions. A bold status line and the shared warning treatment
give the interruption priority while the queue and score sheet retain their
focus order. The instructions stay visible during a reconnect until an
authorized server read confirms the current state.

P6-SCHEDULE/S13 extends Cobalt with a stage/session selector, paused queue ledger,
explicit native moves/destinations and source-bound timing preview. Aligned desktop
columns become labelled sequential phone rows. Confirmation, acknowledged revision,
current-server comparison and retained exact-operation recovery carry the state;
all saved sessions have a print reference. No imagery/material slots, new font,
palette or shell are introduced. The independent Hallmark finish review corrected
preview alignment, the destination prompt and inconsistent synthetic fixture times.
Human language, assistive review and venue rehearsal remain separate release gates.

P5-SUBMISSION/S12 extends the same Cobalt system to the representative checkpoint
review. The studio-wide basic/final ledger separates field-linked blockers from
independent music notices. Actual server availability, named correction scope,
explicit lock confirmation and focused receipt history carry the hierarchy.
The organizer shares these controls with separate acceptance/reopening authority.
No imagery, new font, palette or shell is introduced. Localized phone/desktop
and recovery evidence is in [submission validation](docs/SUBMISSION_VALIDATION.md);
human language, assistive and visual acceptance remains open.

P8-MEDIA/P5-MUSIC extend Cobalt to the application-owned music child workspace.
Current event/studio identity, explicit limits and a ruled current-version ledger
precede the chooser. One URL-selected track and native audio replace a decorative
media gallery. Upfront limits use MiB/seconds and clearly labelled UTC windows;
the organizer's rule disclosure and reasoned correction remain native forms.
Progress distinguishes transfer from server validation, stop is available before
the first progress event, and uncertain writes retain their File/operation for
retry or explicit saved-state comparison. No imagery or material slots are needed.
Human language/assistive/visual acceptance remains a separate release gate.

P5-APPLICATION-ESTIMATES adds an event-day/count ledger to S08 and its owning S06
review. Native labelled counts expose every real calendar day and explicit zero;
current event timezone accompanies the form. The editor retains local values
through errors/session recovery; explicit server comparison controls replacement.
Reasoned organizer corrections and immutable snapshots use a disclosed ruled
history, separate from approval actions. Existing Cobalt tokens, instant focus,
44px controls and ET/EN/RU remain; no images or material slots are needed.
P3-MUSIC-MODEL introduces no premature upload/playback or acceptance controls.

P5-ENTRIES extends the locked Cobalt app system to a searchable studio roster,
calendar-date editor and unscheduled draft/participant workspace at the `/app`
base. The shared organizer editor uses a paired basic/final desktop form and a
sequential phone form, native searchable checkboxes, actual selection counts,
saved issue links and current field availability. Inline receipt/conflict/archive
states retain work and focus. Rendered review removed duplicate/misleading lock
guidance and kept refresh with the other actions. No images, material slots,
palette, remote font or shell replacement are introduced; human acceptance remains
separate. [Validation](docs/ENTRY_WORKSPACE_VALIDATION.md).

P4-STUDIO-PAGES/S18 and P4-PUBLIC-PAGES/S19 introduce separate public reading
surfaces in `packages/public-site`, preserving the locked Cobalt paper/local
Latin/Cyrillic face without importing the authenticated shell or client. Direct
section links, a real class/timetable opening ledger and a stable edition archive
carry the design. Studio branding is stable; festival action/focus roles use only
the shared accessible cobalt/forest/brick choices. Authored text and reviewed
rasters supply the material; no invented photographs, proof, statistics or empty
image frames. Non-home document titles outrank item headings; the studio directory
uses three balanced links. No animation or browser script is needed. Explicit
fallback, no-store errors and responsive no-script links preserve all content at
320–1920px. [Evidence](docs/PUBLIC_SITES_VALIDATION.md) separates technical/visual
checks from approved real material and human language/assistive acceptance.

This baseline covers organizer dashboard, event create/setup, authenticated
list/detail and the P4-REVIEW/P5-APPLICATION S06–S08 slice: independent decision
ledger, ruled queue/detail, short application form and profile/contact editors.
URL filters retain the selected studio; phone layouts stack the same information.
P3 ownership/constraint work extends this system to a read-only performance
register: ruled desktop rows, labelled phone rows, a persistent URL studio filter,
direct owning-application links and ledger-shaped loading placeholders. It adds
no entry editor or fabricated submission/music status. The Hallmark finish review
resolved the loading shape; no imagery or material slots are needed.
P3-HISTORY/CALENDAR-DATES extend the register with a URL-selected, ruled revision
ledger and the event-local age reference date. Captured studio/configuration names
and explicit migration provenance carry the history; participant personal details
stay out of the rendered register. Loading, empty, error/retry, session restoration
and close-to-trigger focus use the same controls and ET/EN/RU system.
P3-ENTRIES-DRAFT adds an inline owner/optional-title form, honest missing-field
summaries and separate stage-order availability. Uncertain saves retain their
operation and fields across filters/session recovery. New nullable snapshots use
the same ledger with explicit unselected labels. Presence never implies eligibility
or submission. No material/image slots are needed.
The shared shell, auth, staff and unfinished workflows retain their
own bounded P9-UI-REDESIGN slices. Preserve their behavior during future adoption;
do not interpret the old visuals as approved or restyle unrelated screens within
P4-CORE or its P4/P5 review/application extension. Human visual, fluent-language
and assistive review remain open.

ADR-025 extends the Cobalt register with studio-wide basic/final checkpoint views,
URL-selected one-at-a-time review, immutable confirmation ledgers, field-scoped
reopening and organizer entry detail/participant editing. A separate inline rules
view offers enabled checkpoints, event-zone deadlines, older-dancer percentages,
credit requirements and nomination overrides. Frozen policy is distinguished from
editable deadlines. Native controls, exact field links, truthful acknowledgements
and retained same-operation retries carry the workflow; no new imagery is needed.

The withdrawal/preset extension adds an active/withdrawn URL filter, retained inline
reason/confirmation and an acknowledged restore outcome with focus return. The
rules view copies the real Dance Express nomination table after confirmation and
creates ordinary options inline; category/age filters keep the working set small.
The preset disclosure closes after copying; the withdrawn empty state explains
how to find active entries. Finite/unbounded limits use native nullable controls.
No imagery, new palette, remote font, shell replacement or material slots are needed.
Technical checks and rendered review remain separate from human visual approval.

The 2026-11-17 CMS continuation keeps the revision ledger and native section
editor. Phone ledger facts use compact paired rows and secondary receipt details
stay disclosed. Private preview receives focus when ready and offers a return
to its trigger. The reviewed canonical facts travel with that preview; document
switches and conflicts require a fresh review before publication. The fresh
Hallmark finish review's two usability findings were resolved and recaptured.

P4-PUBLIC-EDITOR extends Cobalt to the shared CMS at the current `/content` paths.
One URL-selected structured section sits beside a draft/published revision ledger.
Exact IDs and publication impact use native disclosures to keep phone editing
usable; the full identities remain inspectable. Private locale preview, explicit
confirmation, server/local comparison and receipt reconciliation retain state
through session recovery. Teacher/class/timetable and edition content are bounded
native forms; Event facts stay read-only with owning-editor links. Media has
document-owned upload and explicit rights/retirement actions. No stock material,
new shell, remote font or public-page composition is introduced. Static Hallmark
and Playwright rendered evidence are in [CMS validation](docs/CONTENT_EDITOR_VALIDATION.md);
human visual, fluent-language and assistive approval remain release gates.

The review/application finish pass resolved misleading filtered-empty guidance
and repeated approval copy. The two decisions, contact and actual mail state
carry the hierarchy; no imagery or material slots are needed. Validation and
current local completion limits: [review/application evidence](docs/APPLICATION_REVIEW_VALIDATION.md).
