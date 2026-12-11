# App-wide UX audit and redesign plan

Reviewed 2026-11-25. This is the corrective plan for P9-UI-REDESIGN after the user rejected the current experience. Keep the Material action hierarchy and use smaller corners. Redesign the navigation, task hierarchy and forms around what each person came to do. A working flow and a passing browser assertion are separate from visual and usability acceptance.

The first pilot is available in development at `/app/__fixtures/redesign`. Use the organizer, applicant and judge tabs to compare the sample journeys. The working workspace now uses assignment-based navigation, compact preference disclosures, smaller actions and inline password controls. Appearance persists in the current browser. **Venue-aware** opens venue routes and known venue sign-in/recovery returns in Night. **Match device** follows the device everywhere. The findings below record the baseline that prompted the redesign.

## Sign-in and critical findings

| Priority | Evidence | Decision |
| --- | --- | --- |
| P0 · Local sign-in | The existing `localhost:5173` preview served the page. The API on port 4000 returned HTTP 500 from its database health check while the local PostgreSQL container was down. Starting Docker Desktop brought the existing `dance-postgres` container back. The health check then returned 200, and a real browser sign-in through Vite returned 200 for both login and the authenticated profile and landed at `/app/admin`. | Development access was restored without a database reset, reseed, migration, credential or source change. Test with the existing account in the preview. If this recurs, check the [local setup and API health](../README.md#local-setup) before changing authentication. A separate redesign task should give a temporary service failure a localized retry instruction. |
| P0 · Venue glare | The populated judge and moderator screens use dark colors. Their assignment lists, sign-in and recovery are outside that scope. The root declares a light color scheme and the dark shell depends on a mounted live surface. There is no appearance preference. | Provide Day, Night and System appearance for the workspace. For stage and scoring journeys, start in Night before there is data when the user has no explicit preference. Carry the effective mode through sign-in, expiry, denied, recovery and navigation. |
| P1 · Wrong destination | Signed in as the seeded organizer and reproduced Moderator → “No events assigned” and “Ask the event organizer about your assignment.” Judge and Studio representative also appear in the admin rail. `SiteChrome` filters by `hasRole`, which grants every role query to a global admin. The staff landing reads assignments and the organizer live route already has an event. | Show workspace destinations by actual assignment and show organizer-operated live controls within the selected event. Keep navigation visibility distinct from permission checks. Cover all global and event-role combinations. [Shell](../apps/web/src/components/layouts/SiteChrome.tsx) · [Access](../apps/web/src/auth/access.ts) · [Moderator](../apps/web/src/pages/moderator/ModeratorControls.tsx) |
| P1 · Redundant navigation | Home duplicates Events and links to role workspaces. On desktop the rail offers Home, Events, Administrator and staff destinations at the same level. On phones the language row and Menu consume a second toolbar row before the task. | Remove the generic Home tab. Keep the canonical root as a context-aware entry, and let the wordmark return to the appropriate landing. Make a single small header for orientation and preferences. [Home](../apps/web/src/pages/Home.tsx) · [Role landing](../apps/web/src/auth/workspaces.ts) |
| P1 · Focus crowds the text | Chromium at 390 px shows the outer focus halo reaching the password label and crossing the judge criterion hint. The shared input ring uses a 3 px outline with a 3 px offset and a 3 px surface shadow. Key-driven route changes also show a heavy full-width heading outline. | Give the field group room for a smaller, contrast-tested ring and reserve space for inline actions. Keep deliberate keyboard focus and skip-link behavior. Reproduce with labels, hints, errors, autofill, zoom and actual score values. [Shared styles](../apps/web/src/index.css) · [Field implementation](../apps/web/src/components/ui/Foundation.tsx) |
| P1 · Credentials and recovery | At 390 px the password toggle occupies its own row, and four help links compete with the actual sign-in action. The generic server failure gives no useful recovery step. | Use a trailing show/hide control inside the password field. Put “Forgot password?” beside the field or immediately below it. Place signup and verification/draft recovery where their audience needs them. Distinguish wrong credentials, verification required, rate limit, offline and temporary service failure. [Sign-in form](../apps/web/src/auth/LoginForm.tsx) · [Sign-in page](../apps/web/src/auth/LoginPage.tsx) |
| P1 · Sign-out scope | Account, account switching and session recovery use the same all-device operation. The API increments the user's session version and audits the change. It revokes all sessions, so changing the label alone would misrepresent the effect. | Make “Sign out” apply to the current session. Use “Switch account” in identity mismatch and invitation flows. Evaluate whether account security needs a separate all-session action. Decide session identity, revocation, expiry, compatibility and audit behavior in an ADR before changing the API. [Account menu](../apps/web/src/auth/AuthNav.tsx) · [Recovery](../apps/web/src/auth/SessionRecovery.tsx) · [API](../apps/api/src/controllers/AuthController.ts) |
| P1 · Actions lack hierarchy | The action radius is 999 px. Event detail ends with a link strip for up to seven organizer tools. At 390 px the review screen gives decision saves, estimates, profile and contact roughly equal prominence. CMS places most publishing and revision controls before the editor. | Keep one primary action per working state. Start with an 8 px action/input radius and square off workbench panels. Use quieter disclosure for history and administration. Give navigation calls to action button styling when prominence is needed and keep their link semantics. |

## Navigation and page structure

| Audience | Landing and primary destinations | Context and utility |
| --- | --- | --- |
| Signed-out visitor | Enter from the studio or festival public site. The workspace root presents sign-in and the relevant signup/application entry, with safe return to the requested event. | Language and appearance stay available. Hide operational destinations until the person can use them. |
| Organizer | Land in the organizer's event list with attention items and a single **Create event** action. Open an event into a workspace with **Overview**, **Setup**, **Applications**, **Entries**, **Staff**, **Schedule**, **Scoring**, **Live** and **Results** grouped by workflow. Scope website content to a separate workspace. | Keep event name, state and switching visible. Keep invitations with staff and offer a cross-event view where useful. Use the existing organizer live route for actual stage work. |
| Applicant / representative | Land in **My applications** with the current or next task. Open a studio/event workspace with **Application**, **Dancers**, **Entries**, **Music** and **Review** as available. Show both decisions and explain which one blocks the next step. | Show studio and event together. Remove the second journey to the same applications screen. Keep multiple studios explicit. |
| Judge | One active assignment opens its scoring workspace. Multiple assignments open a short event/stage picker. Display the current performance, score progress and save/submit state first. | Make Night available at arrival, including any empty or expired-session view. Only a genuinely unassigned judge sees assignment help. |
| Moderator | One active assignment opens the stage controls or session picker. Multiple assignments open a short picker. Show current item, next item, sheet readiness and the applicable stage command together. | Keep stage and session visible. Put print and exception commands in secondary positions. Give activity and reconnect state predictable placement. |
| Multiple roles | Default to the authorized return destination, then the organizer workspace or actual role work. Offer a workspace switcher when there is meaningful choice. | Confirm event and studio on arrival. Enforce server authorization on direct URLs, inactive roles and reassignment. No-access, missing and unavailable states need context-appropriate exits. |

Use one event navigation pattern across all organizer screens. A page has a title, identity/status and its next task. Preserve useful deep links, Back behavior, list filters and protected draft recovery. Move the locale control into one compact **Language** disclosure with the current endonym and three options. Keep the guest control easy to find. Keep language of the interface, account email language and CMS content/preview language visibly distinct. The public switcher changes the locale URL and retains the equivalent destination.

## Page and interaction audit

The inventory follows the mounted private router and public route parser. Each row groups controls that serve the same task. “Retain” decisions below preserve the current operation and put it in the stated visual hierarchy. All new copy ships in ET, EN and RU. [Private routes](../apps/web/src/routes/index.tsx) · [Public routes](../packages/public-site/src/routes.ts)

| Surface | Findings and control decisions | Acceptance scenario |
| --- | --- | --- |
| Shared shell, Home, denied and not found | Remove Home duplication and the all-role rail. Retain the skip link, wordmark, menu trigger and account disclosure with stable order. Use a compact locale control and appearance choice. Role-filter profile and return links by audience. Replace generic **Home** exits with **Back to events**, **My applications**, **My assignments** or **Sign in** where appropriate. Use the same retry placement and accessible error announcements across guards. | Keyboard can open, traverse and dismiss each disclosure. Escape returns focus and navigation moves focus to a concise destination heading. No admin-only account sees a staff assignment tab. Direct forbidden links disclose only allowed information. |
| S01/S02 · Events and event detail | Make the edition name or a clearly styled **View event** link open details once per row. Admin **Create event** stays in organizer space and row **Setup** belongs to event work. Put time, location, availability and the correct application action together. Keep detailed hours and organizer phone/email as disclosures when secondary. Replace the organizer link strip with event navigation. Retain linked anchors for contact and readiness. | Open, upcoming and closed registration each lead to the appropriate application or status destination. Missing dates/artwork/venue, request errors and the Russian phone layout remain usable. |
| S03 · Sign in, signup, verify, recover, correct email, reset and resume | One submit action per state. Use the inline visibility control wherever a password is entered, including reset, signup and session recovery. Label email and password fields for autofill and keep pasted credentials supported. Use back-to-sign-in navigation and state-specific resend/correct/reset actions. Group recovery proof, reload, discard and forget-on-device with their draft and consequences. Verification and reset terminal screens identify the next step. | Login retries preserve the form and safe return. Signup, verification, stale link, wrong account, offline and expired session have an actionable exit. Visibility toggling keeps password value, caret and predictable focus. |
| S04 · Account and profile | Profile owns identity and account preferences. Render interface language as an immediate control in chrome and email language as a labeled account setting with explicit save/default states. Present role assignments as event access with readable status. Remove repeat **Recover draft** and **Applications** shortcuts from account where unrelated. Replace browser confirm for everyday sign-out with focused product behavior, including an unsaved-work decision when applicable. | Separate browsers and two tabs demonstrate the agreed current-session and all-session behavior, session expiry and recovery. A failed sign-out leaves state truthful and retriable. |
| S05 · Organizer list, event setup/create/edit | Make status, blockers and next step scan together. Consolidate event details/setup/staff/schedule/scoring/live/results navigation into the event shell. Group form into basics, dates and zone, registration, description and media. Keep the timezone suggestions, cutoff and DST ambiguity controls near the affected dates. Differentiate image upload and save from stage transitions. Place cancellation in an event actions disclosure with a named consequence. | Create and edit in a phone viewport, open a blocker and focus its field, resolve a DST fold, preserve a dirty draft, then preview and confirm a stage change. |
| S06 · Review applications | Keep **Review type** and **Decision filter** adjacent to the queue. Make the selected studio, scope and next decision unmistakable. On mobile move from list to a detail view with a real Back link. Prioritize the two independent decisions with distinct save labels. Put estimates, profile/contact edits and notification history in supporting sections. Keep clear-filter, contact, notification retry and reasoned correction near their relevant record. | Update organization and event decisions independently. A selected filtered-out record stays identifiable. Review, conflict and notification retry preserve the draft and show the actual outcome. |
| S07/S08 · My applications, application/status and studio details | Use one application landing. Replace interchangeable **Open**, **View** and **Continue** with state-specific **Start application**, **Resume application** and **View status**. Place required fields, estimates and optional studio details in clear groups. Scope studio links, named approval states and contact to the active event. Put reapply, withdraw and profile correction beside their consequences and explain when a prerequisite blocks entries or music. | Roleless verified applicant can start or resume without a staff menu. Switching studios preserves the selected application and recovery identity. Neither approval is mistaken for the other. |
| S09 · Dancer roster | Put **Add dancer** above the roster. Make Edit a named row action, group archive away from routine editing, and give close/discard the same behavior as other record editors. Keep refresh/retry secondary and make conflicts identify the changed fields. Preserve eligibility and locked-state messages. | Find, add, edit and archive an eligible fixture using touch and keyboard. Select another record with dirty fields and recover from a failed save. |
| S10 · Entry list/create/edit | Put list state, search/filter and **New entry** by the list. Keep category, age and format controls together with eligibility and actionable empty states. Give participant selection named checkboxes and preserve scroll/focus at the changed selection. Group Save, Cancel and scoped compare in the editor. Handle withdraw/restore per row and link directly to music with the entry context. | Draft a performance, select eligible dancers, switch list state, edit and return. Hidden/disabled controls reflect actual eligibility or lock, even after a recovery read. |
| S11 · Music | Put the current track and status first, then **Choose file** and Upload/Replace. Show limits before selection and explicitly distinguish upload progress, processing, attached and confirmed. Keep track switching, attach/new track, audio playback, retry and cancellation in context. Limit rules, accept and reopen controls to organizer work, with reason and effect. | Touch, keyboard and native picker can select and play a file. Failed or lost upload keeps track/version identity. Time limits and missing music never stand in for checkpoint status. |
| S12 · Checkpoints, entry register and entry rules | Turn Basic/Final selection into an explicit switch with current state. Show blocker list, readiness and scope of the lock before one submit action. Keep music a parallel status. In the organizer register, group search, studio and active/withdrawn filters, and use clear/reset appropriately. Put configuration, preset copying, allowed combination selectors, option creation, review history, reasoned reopen, compare and correction in their respective task rather than one page action strip. | Representative can find and fix a real blocker and understand what submission locks. Organizer can open history and reopen the intended checkpoint or limited fields without affecting approval. |
| S13 + scoring setup · Schedule and scoring configuration | On a phone, status metadata and three management disclosures put the queue below the first viewport. Make stage/session selection lead directly to the queue. Move create stage/session and edit assignments behind focused controls. Group add/move/reorder/remove by row and give keyboard-accessible ordering. Separate preview from acknowledged save. In scoring setup, group rubric versions, language disclosures, criterion actions, category bindings and panel membership. Keep print/history and conflict resolution contextual. | Build and save a source-bound schedule with no drag dependency. On a stale source compare before confirming. Rubric/panel preview identifies exact version and impact. |
| S14 · Moderator and organizer live | At 390 px the session picker and two large item blocks push **Advance** and **Pause** toward the bottom of the 900 px test viewport. The fixture shows the sheet count and a disabled Advance. Place the readiness explanation by the command and make current/next items compact. Keep session switch deliberate with pending work. Place Pause/Resume/Start/Advance by the stage state. Move Skip, Requeue and sheet correction into labeled exception surfaces with target, reason and consequence. Put connection, print, retry and compare in predictable positions. | At venue widths and screen brightness, the stage lead can identify the current item and available command within the first viewport. A lost response resolves against the exact operation before a retry. |
| S15 · Judge | At 390 px the chrome, connection controls and stacked metadata push the score field down to the lower viewport. Keep active performance, rubric criterion, range/step, value and progress concise. Make comments secondary and preserve score entry when the connection state changes. Keep assigned sheet selection, refresh, review, submit, cancel and compare/reapply explicit. | Judge can enter zero and fractional values, review and submit one exact sheet. A lost response, access revocation or new stage item keeps focus and draft behavior truthful. |
| S16 · Private results | Put sign-off readiness, calculation group and selected revision above the ranks. Give Save calculation and Finalize different labels/hierarchy. Pin confirmation to the selected revision and evidence. Keep refresh, retry and use-server actions within reconciliation. | Verify a calculation group, switch revisions and finalize exactly the reviewed revision. Result data stays private. |
| S17 · Staff, invitations and acceptance | A standalone **Try again** appears between the invite form and the revoked record. Label the actual read action and show retry where the failed read occurred. Make event-specific Staff the default and cross-event Invitations a secondary view. Keep role, event and email locale selectors by invite. Distinguish Resend/Renew, Revoke invitation and Remove assignment, with named targets and confirmation. On acceptance and wrong account screens make the next step and account switching explicit. | Create and accept an invitation, switch accounts without global logout, then revoke/remove against the correct event. Rejected and expired cases give safe next steps. |
| S18 · Studio public site | The desktop fixture displays Classes, Timetable and Teachers twice and offers both **Joining** and **Ask about joining**. Audit home, about, teachers, classes, timetable, join, contact and media together. Put one **Find a class** or **Join** action first and consolidate the directory/footer. Keep names linked to class/teacher anchors and email/phone operable. Use timetable day, time, location and class first. Media and empty states follow published content. | A parent can find a class, check its time and contact the studio from a phone without signing in. Switch locale in place and verify long content and missing translations. |
| S19 · Festival public portal | The portal fixture repeats the upcoming edition and gives a separate navigation row to Home alone. Use that space for the current edition and its decision path. Audit portal, festival/archive, edition landing, rules, judges, registration, results/archive and contact. Clearly separate upcoming and past editions. Put facts and current registration handoff high on the edition page. Preserve published artwork, stage/registration truth and approved external/contact action. Keep archived documents named and scoped to edition. Use one edition navigation system. | Visitor can find the current edition and its rules or enter the approved registration path. Test with and without artwork, a retired/changed policy and archived-only results. |
| S20 · Content editor | At 390 px publication/revision panels take the first viewport and source/preview selectors display raw codes. Lead with document identity, section editing and draft status. Use full language names and distinguish authoring, translation and preview. Give draft save and private preview clear progression. Keep Publish/Unpublish/Rollback, archive, revision receipt, alignment warning and rights actions scoped to the selected document and revision. Keep create festival/edition, copy edition, reorder/remove repeaters, link event, upload/approve/revoke/retire image and translation clear controls context-specific. | Edit translated content, preview the exact saved revision, switch documents and publish with impact visible. Lost response and late preview never change the wrong document. Private media stays private. |

### Dropdowns, disclosures and controls

The source pass enumerated 47 native select declarations across the private UI, plus menu toggles, datalist, disclosures and confirmations. Some declarations render several fields, such as category/age/format or CMS fields. Review every rendered variant when replacing a shared control.

| Controls | Treatment |
| --- | --- |
| Shell Menu, Account, locale and appearance | Use disclosures with visible name, expanded state, selected value and stable focus. Use a popover only where it can fit. Show the current language endonym in the trigger. On phones keep task navigation and account actions easy to reach. |
| Signup/account locale, staff invitation event/role/email language, CMS source/preview language | Use full endonyms where the option is a language. Explain any account/default choice in context. Native selects for short options. For a long event or document list, compare search/select with a short list before choosing a custom control. |
| Event setup cutoff/source language, timezone datalist and DST offset; entry-specific deadline DST offset | Keep explicit no-cutoff and timed choices. Show effective event time and distinguish a real zone from an offset. A repeated local minute must show both valid instants with clear labels. Keep date/time picker behavior available in Windows and mobile browsers. |
| Application review scope/filter, decision status and reason; roster/entry/register state, studio and owner; category/age/format filters and combination editing; entry option type and correction target | Give each field a distinct label and stable selected value. Keep filter state in the URL where appropriate. Show why a filter has no matches or why a target is unavailable. Test both states of active/withdrawn and both approval decisions. |
| Schedule stage filter, selected session, destination session, editor stage and moderator; scoring template binding; judge sheet; moderator session and exception target; music track; results calculation group and revision | Display enough identity to distinguish each option, including event/stage/session where needed. Make a change explicit if it can discard or reconcile work. Keep selection readable and non-destructive in both themes. |
| CMS festival/document copy, section, handoff type, event link and content-specific single/multiple choices | Use contextual names and explain unavailable choices. Keep short single-choice controls native. Evaluate visible checklists for short multiple choices and searchable multi-selection for longer lists. Test keyboard selection and current selections with long localized names. |
| Details/summary, confirmations, row controls and files | Use disclosures for secondary content and keep blocking requirements visible. For consequential actions use one named confirm step with cancel, focus return and outcome. Review retained browser confirmations during migration. Provide accessible labels for icon/reorder actions, label all controls, keep native upload/audio interactions accessible, and test sticky areas and keyboard focus. |
| Buttons and links | Commands such as save, preview, copy, retry, select-in-place, show/hide and sign-out use buttons. Navigation, contacts, downloads and deep links use anchors. Give prominent navigation links the same visual treatment as primary/secondary actions. Standardize primary, tonal, outlined, quiet and destructive states. Explain disabled actions near the control and preserve one authoritative pending/receipt state. |

## Day and Night requirements

- Define semantic tokens for canvas, raised surfaces, ink, secondary text, borders, focus, action hierarchy and each feedback state. Keep dark mode low-glare with restrained warm accents, readable control boundaries and no large bright surfaces in live work. Maintain distinguishable stage, connection, warning, draft and acknowledged states without color alone.
- Apply the resolved appearance at the document root before first paint. Let explicit Day or Night win, use the OS preference in System, and use a Night default for the live/scoring journey when no preference was saved. Persist device preference and retain it across language changes, authentication, reload and role shifts. Use native `color-scheme` and theme color for inputs, select menus, autofill and browser chrome. Keep print intentionally light.
- Test menus, native date/select affordances, account/recovery, overlays, focus, errors, offline and initial loading in both modes. Verify the transition between open portal, sign-in and intended venue route without a light flash. Give the public sites matching semantic modes while preserving artwork and localized URLs. Preserve functional server-rendered navigation without scripts.
- Set control geometry with a visible, non-overlapping focus indicator, 48–56px hit areas for primary venue actions and score controls, clear touch spacing and protection from accidental second activation. Check representative text and control/state contrast in each mode, including 4.5:1 for normal text and 3:1 for essential non-text UI boundaries. Validate actual venue devices and brightness with the judge and stage lead.

## Implementation order and review

1. **Navigation and interaction proposal.** Deliver clickable flows for organizer → event → Live, applicant → application → next task, and judge sign-in/recovery → score. Show phone and desktop for both themes. Compare a compact top-bar and a contextual rail at realistic data density. Set page composition, type hierarchy and spacing from the tasks and content. Review for first action, context, meaningful Back and dead ends before changing shared UI.
2. **Shell, access and low-glare foundation.** Implement the role and event navigation, locale/appearance controls, action/field geometry, inline password control and sign-in failure guidance. Build the fixed shell through auth, empty, loading, denied and live routes before migrating more screens. [ADR-033](adr/033-browser-session-sign-out.md) defines current-session and account-wide sign-out.
3. **Venue journeys.** Redesign judge and moderator together with organization-scoped live entry, recovery and print. Prove actions remain reachable in day/night, offline and on reconnection. Rehearse with intended devices and network independently of the remaining appearance work.
4. **Organizer and studio journeys.** Redesign event discovery/setup, approvals and staff, then application/roster/entries/music/checkpoints, then schedule/scoring setup/private results. Iterate each full journey, including forms, dropdowns, filters, confirmation and recovery.
5. **Public and CMS.** Redesign studio and festival paths in tandem with the editing journey. Verify localized publication and existing registration/archive behavior using representative content. Keep each existing public release gate.
6. **Full regression and human acceptance.** Compare before/after at 320, 390, 768, 1440 and 1920 px where applicable, with portrait/landscape, 200% zoom, keyboard, screen reader, reduced motion and ET/EN/RU. Cover empty/no match, pending, retry, stale/conflict, lost response, denied, and reassignment. Run the existing behavioral suites with new task-level assertions and visual snapshots. Record task completion, errors, avoidable navigation and recurring points of hesitation with each representative role.

Each slice gets three reviews. First, walk the task as its user and check the visual order without relying on the implementation design. Next, inspect rendered controls and their pending, empty, error and keyboard states against the contracts. Finally, repeat the full task after fixes with an alternate locale, narrow viewport or Night and test what breaks when the network or role changes. The organizer, representative and venue staff review their own journeys before redesign closure.

Stop a slice from advancing when an advertised destination is unusable for the role, a primary venue command cannot be found from the first viewport, a control loses focus or covers its own label, the theme flashes a light page in the venue journey, or a recovery step obscures whether a write succeeded. Capture each reproduction and repeat the same steps after the correction.

## Source index for interaction review

| Slice | Components that own the controls |
| --- | --- |
| Shared and S01–S04 | [Chrome](../apps/web/src/components/layouts/SiteChrome.tsx), [account menu](../apps/web/src/auth/AuthNav.tsx), [language control](../apps/web/src/components/LanguageSelector.tsx), [shared UI](../apps/web/src/components/ui/Foundation.tsx), [auth flow pages](../apps/web/src/auth/), [event listing](../apps/web/src/pages/events/EventsList.tsx) and [details](../apps/web/src/pages/events/EventInfo.tsx). |
| S05–S08 and S17 | [Organizer landing](../apps/web/src/pages/admin/AdminDashboard.tsx), [setup form](../apps/web/src/pages/events/EventForm.tsx), [event actions](../apps/web/src/pages/events/EventEdit.tsx), [applications and review](../apps/web/src/pages/applications/), [staff](../apps/web/src/pages/admin/StaffPage.tsx), [cross-event invitations](../apps/web/src/pages/admin/InvitationsPage.tsx) and [acceptance](../apps/web/src/auth/InvitationPage.tsx). |
| S09–S12 | [Roster and entries](../apps/web/src/pages/entries/), [music](../apps/web/src/pages/music/MusicPage.tsx), [register, entry rules and checkpoint panels](../apps/web/src/pages/performances/). |
| S13–S16 | [Schedule and session editor](../apps/web/src/pages/schedule/), [scoring setup](../apps/web/src/pages/scoring/ScoringPage.tsx), [stage controls](../apps/web/src/pages/moderator/ModeratorControls.tsx), [judge controls](../apps/web/src/pages/judge/JudgeInterface.tsx) and [private results](../apps/web/src/pages/results/ResultsPage.tsx). |
| S18–S20 | [Public site shell and page bodies](../packages/public-site/src/index.tsx), [public route variants](../packages/public-site/src/routes.ts), [CMS commands](../apps/web/src/pages/content/ContentPage.tsx) and [CMS field controls](../apps/web/src/pages/content/ContentFields.tsx). |

## Organizer workspace audit 2026-12-11

Impeccable critique and technical audit focused on S05, from the organizer
workspace to the event overview and Live console. Playwright rendered synthetic
events and accounts. The baseline review used the 320–1440 px workspace and
expanded event menu, a two-event Night trace at 320 px, and the assigned Live
console at 390 px. The original workspace scored **22/40** for usability and
**13/20** for technical quality on the sampled flow. The scores are heuristic
judgments. The workspace made the stage visible and the two approval records
independent. Its generic administration layout gave event creation more visual
weight than the work already in progress.

Status visibility, consistency and recovery scored 3/4 each. Efficiency
scored 1/4. Terminology, user control, error prevention, recognition, visual
hierarchy and help scored 2/4 each. The technical review scored accessibility,
theming and reflow at 3/4, with performance and implementation at 2/4 each.

| Priority | Observed friction | Disposition |
| --- | --- | --- |
| P1 | A pre-registration event with missing fields appears ahead of a running event. Live is absent from both actions in the running event's row. | Put live events first and share the stage action with the event overview. Create event stays secondary when the list has events. |
| P2 | Event titles repeat in each action. At 320 px the labels wrap and the organizer has no direct overview link or date and venue on the landing. | Link the title to the event overview. Show the stage, event-local date and venue together. Keep the event name in each action's accessible name. |
| P2 | The approval totals are unlabeled as pending and the generic retry has little context in a multi-event list. | Group both filtered links under Pending reviews and label the retry Reload pending reviews. Keep their event scope in the accessible names. |
| P2 | The expanded mobile event menu gives nine links equal prominence and pushes the selected event below the menu. | Review grouping and current-event context in the next shared-navigation slice. Keep Overview, Setup and Live directly reachable by keyboard. |

The weakest usability dimensions were efficiency for a returning stage lead,
event recognition for a director comparing editions, and visual hierarchy on a
phone. The technical pass checked keyboard order, target size, reflow, token use
and request structure. A pending-review read still runs once per event. Its
latency at real event volumes remains unmeasured.

The new browser regression failed on the original list ordering. Six localized
cases pass after the change, with mobile Night and desktop Day captures in ET,
EN and RU. They check the event-local preferred date format, both scoped review
links, a keyboard jump to the correct Live route and a 44 px action at 320 px.
All 73 Chromium checks passed across event setup, account preferences,
moderation and the redesign preview. The retained setup path still opens
registration through F05. Workspace tests, typecheck, lint, build and Prisma
generation and validation passed. Prisma's format check flagged the unchanged
schema.
The Impeccable detector returned no findings on the four edited UI source files
or on the rendered organizer landing at 320 px in Russian Night and 1440 px in
English Day. Hallmark reported two observations in the shared stylesheet about
the display font and the catalog of filled button variants. Playwright supplied
the rendered check.
Director, assistive-technology and venue acceptance remain open.

## Organizer event navigation audit 2026-12-11

The Impeccable review checked the organizer's expanded event menu in the event
overview and its use from direct organizer routes. At 320 px the old menu moved
the overview heading down by 236 px. The nine destinations formed a flat grid,
and the event name sat below it. On a phone the director had to scan every
destination to find Live or go back to the organizer list to switch events.

The shared navigation now groups destinations under Event, Registration and
Competition. The selected event and All events sit above the groups on both
phone and desktop. The phone panel opens without moving the page, marks the
current section, closes when focus leaves or the user taps outside, and returns
focus to the trigger on Escape. Links keep their event scope and current-section
query. Event names come from the authorized view already loaded by each screen.

The layout-shift regression failed before the change. The 320 × 568 px Night
checks in ET, EN and RU verify that Live fits in the open panel, keeps a touch
target of at least 44 px and leaves the underlying heading in place. The delayed
event-switch regression confirms that the former name clears, the new name
appears without moving keyboard focus, and reopening the panel makes no extra
event request. Localized overview and results checks verify the groups, selected
links and event identity.

The broad Chromium run passed 292 of 293 cases. The single failure came from
the previous dashboard locator, which expected a review link without its event
name. The corrected test and all five other final focused cases passed.
Workspace tests, typecheck, lint, build and Prisma generation and validation
passed. The public-server startup case passed with Chromium closed after two
timeouts during parallel browser validation. Prisma's format check flagged the
unchanged schema.

Impeccable's source scan and 1440 px English Day render returned no findings.
Its 320 px Russian Night render flagged the page text covered by the open panel.
The panel dismisses when focus leaves and the Playwright checks verify Escape
and outside-click dismissal. Hallmark reported no floor failures and granted the
documented waiver for the navigation controls that stay available during view
loading. Director, assistive-technology and venue acceptance remain open.

## Button and link naming audit 2026-12-11

Impeccable Critique covered the signed-in workspace, account and access flows,
and both public sites. The source inventory reviewed 99 product TSX files and
identified 417 declarations: 234 buttons, 148 links and 35 disclosure summaries.
Fifty-four links explicitly use a button-like variant or the public primary
style. Repeated records, localized branches and authored names produce more
rendered instances. The inventory includes ET/EN/RU labels and accessible-name
overrides where statically available. It keeps runtime labels as expressions.
Development fixtures and browser-provided picker controls are outside the count.

Fresh Chromium evidence covers Events at 320 px in Russian Night and 1440 px in
English Day, and studio and festival pages at 320 and 1440 px with JavaScript
disabled. The design review also used existing synthetic workspace captures.
Impeccable's detector returned zero findings on the two product source trees
and both Events renders. The copy, hierarchy and voice-control findings below
come from manual review. Other data-dependent states have source coverage and
remain candidates for rendered checks when changed.

### Events row

The [Events list](../apps/web/src/pages/events/EventsList.tsx) renders **More info**
as an outlined link and **Event setup: {event}** as a plain link. The latter
appends the event name directly to its visible label. The [discovery stylesheet](../apps/web/src/pages/events/event-discovery.css)
underlines links without a button variant. At 1440 px the setup link takes
339 × 24 px in the synthetic render, beside a 109 × 44 px More info action.
On the 320 px Russian render, setup wraps to a second line. The selected event's
name is already the row heading.

Link the event title to its overview and show one compact outlined **Setup**
action for authorized organizers. Reuse **Setup / Seaded / Настройки** from the
event rail. Include the event name in the action's accessible name after the
visible label so an assistive-technology user can distinguish rows. Use **Event
setup** for the page heading. Align the organizer landing's setup link to the
same short label.

### Naming and presentation rules for the follow-up

- Links open a page or resource, including file downloads, contacts and real
  section jumps. Keep a real destination when an important navigation link uses
  the filled or outlined action style. This supports opening another tab,
  copying the target and browser navigation history.
- Buttons run commands, submit forms, open dialogs or change the current view.
  A filter can store its state in the URL while remaining a button. A disclosure
  names the content it reveals. Reserve the strongest treatment for the current
  task, and use underlined links for record names, contextual jumps and inline
  references.
- Use a short visible label when the object is already named next to it. For
  repeated controls, include the visible wording first in the accessible name
  and add the record's name. Name the object visibly when it clarifies the
  operation or its consequence, such as **Submit and lock sheet**.
- Give review and commitment separate labels. Put the operation's consequence
  and recovery details beside the control. Use distinct labels for reloading
  current data, retrying an exact operation and discarding local work.

These rules follow the W3C [button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/),
[link pattern](https://www.w3.org/WAI/ARIA/apg/patterns/link/) and
[Label in Name guidance](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html).

### Findings and proposed labels

| Priority | Surface and finding | Proposed treatment |
| --- | --- | --- |
| P1 | Events row repeats the event name and gives **More info** stronger styling than the direct organizer task. [Events list](../apps/web/src/pages/events/EventsList.tsx) | Link the event title to Overview. Style **Setup** as the compact row action and include the event name in its accessible name. |
| P1 | The English and Estonian dancer **Edit details** labels are overwritten by accessible names starting with **Edit dancer**. The Estonian staff removal label also diverges from its accessible name. [Roster](../apps/web/src/pages/entries/DancerRoster.tsx) · [Staff records](../apps/web/src/pages/admin/StaffRecords.tsx) | Use **Edit** plus the dancer name in the localized accessible name. Keep **Remove access** at the start of the corresponding accessible name in each language, then identify the person. |
| P1 | **Publish revision** opens review and **Confirm** changes the public page. The same confirmation control can publish, unpublish, archive or change media rights. [Content editor](../apps/web/src/pages/content/ContentPage.tsx) | Use **Review publication** to open and **Publish revision** to commit. Give each other final command its own verb, including **Unpublish**, **Archive edition** and **Revoke rights**. Keep the revision, target and impact in review. |
| P1 | Live's **Advance** and **Pause** leave the stage lead to infer whether they affect the current performance or the queue. [Live console](../apps/web/src/pages/moderator/ModeratorControls.tsx) | Use **Next performance** while another slot remains, **Finish queue** when the action ends it and **Pause queue** for pause. Retain the distinct missing-sheets exception and its confirmation. |
| P2 | **Administrator**, **Organizer workspace** and **Competition operations** lead to the same organizer landing. **All events** in the event rail leads there too, while the nearby **Back to events** leads to discovery. [Workspace links](../apps/web/src/auth/workspaces.ts) · [Event rail](../apps/web/src/components/layouts/OrganizerEventLayout.tsx) · [Event overview](../apps/web/src/pages/events/EventInfo.tsx) | Use **Organizer** in app-wide navigation and **Organizer workspace** for the organizer return. Use **All events** for the event discovery list. |
| P2 | The staff **Create invitation** jump scrolls to the form, whose submit button has the same name. The all-invitations list repeats the event name in **Manage staff for {event}**. [Event staff](../apps/web/src/pages/admin/StaffPage.tsx) · [Invitation form](../apps/web/src/pages/admin/StaffInvitationForm.tsx) · [Staff records](../apps/web/src/pages/admin/StaffRecords.tsx) | Use **New invitation** for the jump and **Create invitation** to submit. Use **Staff** in a row where the event is already visible. Keep the event in the accessible name. |
| P2 | Three account forms share **Submit request**, and several registration entries use **Start studio signup** for different steps. [Recovery](../apps/web/src/auth/RecoveryPage.tsx) · [Sign-up](../apps/web/src/auth/RegisterPage.tsx) · [Sign-in](../apps/web/src/auth/LoginPage.tsx) | Use **Send reset link**, **Send verification email** and **Request email change** for the three recovery submits. Use **Create studio account** for account creation and **Start studio signup** where it opens the flow. |
| P2 | Event setup uses **Confirm change** for opening or closing registration and for transitions involving schedule and Live. [Event setup](../apps/web/src/pages/events/EventEdit.tsx) | Name the commitment directly, such as **Open registration**, **Close registration** or **Start Live**, with the selected event and next stage visible in the confirmation. |
| P2 | Applicant and entry workspaces use **Prepare music**, **Music**, **Studio checkpoints**, **View status** and **Review next steps**. Review, return and status labels vary across these adjacent views. [Applications](../apps/web/src/pages/applications/ApplicationsPage.tsx) · [Application detail](../apps/web/src/pages/applications/ApplicationDetail.tsx) · [Entry workspace](../apps/web/src/pages/entries/EntryWorkspace.tsx) | Use **Music** and **Checkpoints** for section destinations. Use **View application** for a status link and the specific next task when the applicant can act. Keep **Resume application** for saved drafts. |
| P2 | The application confirmation button uses **Confirm action** after different commands. [Application confirmation](../apps/web/src/pages/applications/Confirmation.tsx) | Repeat the actual commitment on the final button, such as **Cancel application** or **Reapply**, with the target and consequence in the dialog. Use **Back** for dismissing a dialog that confirms cancellation. |
| P2 | **Close** navigates away from the music page and can return to either the entry list or final details. The organizer and studio entry editors use similar generic labels for local close and route return. [Music](../apps/web/src/pages/music/MusicPage.tsx) · [Entry workspace](../apps/web/src/pages/entries/EntryWorkspace.tsx) · [Entry editor](../apps/web/src/pages/performances/PerformanceEditor.tsx) | Use **Back to entries** or **Back to final details** for the existing route return. Use **Close editor** for the local panel, with the established discard guard. |
| P2 | **Validate preview** and **Review queue changes** open the same schedule review. **Generate remaining queue** appends eligible entries. [Schedule](../apps/web/src/pages/schedule/SchedulePage.tsx) | Use **Review schedule** at both entry points. Use **Add remaining eligible entries** for the append action and **Remove from queue** for removal from the draft queue. |
| P2 | **Review scoring preview** and **Review setup changes** open the same scoring preview. [Scoring setup](../apps/web/src/pages/scoring/ScoringPage.tsx) | Use **Review scoring setup** at both entry points and **Save scoring setup** for the commit. |
| P2 | Recovery uses **Reconcile and retry the same operation**, **I compared server state; resolve this attempt**, **Compared, start again** and several versions of **Try again**. [Schedule](../apps/web/src/pages/schedule/SchedulePage.tsx) · [Music](../apps/web/src/pages/music/MusicPage.tsx) · [Results](../apps/web/src/pages/results/ResultsPage.tsx) | Use labels that match each handler, such as **Check save status**, **Retry save**, **Review current tracks** or **Clear pending attempt**. Explain exact retries, preserved drafts and replacement effects beside the controls. |
| P2 | CMS repeaters expose identical **Move up**, **Move down** and **Remove** names in every row. [Content fields](../apps/web/src/pages/content/ContentFields.tsx) | Keep the concise visible labels and add a localized record name or position to each accessible name, such as **Move up: Class 2**. |
| P2 | Public festival **Open registration** opens the approved provider. Organizer **Open registration** opens the event's application stage. [Festival](../packages/public-site/src/festival.tsx) · [Event setup copy](../apps/web/src/i18n/eventSetupTranslations.ts) | Label the visitor handoff **Go to registration** with an external cue. Keep **Open registration** for the organizer command. |
| P2 | Studio **Ask about joining** links to the site's joining guidance. Repeated **See class times** links lead to different timetable anchors. [Studio](../packages/public-site/src/studio.tsx) | Use **How to join** for the guidance page. Keep **See class times** and add the class name to each accessible name. |
| Keep | **Find a class** leads the studio homepage and **View timetable** supports it. **Review scores** precedes **Submit and lock sheet**. **Save calculation** and **Review finalization** have different effects. [Public home](../packages/public-site/src/index.tsx) · [Judge](../apps/web/src/pages/judge/JudgeInterface.tsx) · [Results](../apps/web/src/pages/results/ResultsPage.tsx) | Keep the visual hierarchy and the explicit distinction between reviewing and committing. |
| Keep | Profile uses separate save controls for language and date format. **Sign out** and **Sign out everywhere** identify different session scopes. [Account language](../apps/web/src/auth/AccountLanguage.tsx) · [Date format](../apps/web/src/auth/AccountDateFormat.tsx) · [Sign-out](../apps/web/src/auth/SignOutActions.tsx) | Keep the object and scope visible on these commands. |

The scoped heuristic score is **21/40**. Status visibility and user control each
scored 3/4. Consistency scored 1/4. Terminology, error prevention, recognition,
efficiency, visual restraint, error recovery and help each scored 2/4. The
largest usability costs are inconsistent action labels, repeated context and
unclear commitment points across consecutive screens.

Start the follow-up with the Events row and shared destination labels. Then fix
accessible-name mismatches and specific commit labels on staff, live and
publication screens. Check each group with its existing ET/EN/RU flows and keep
the returning applicant review in the cross-role queue.

## Evidence boundaries

This pass used the live VS Code preview's local URL for real organizer sign-in and the unassigned moderator reproduction. Isolated Chromium fixtures supplied repeatable roles, contents and state transitions. The source inventory spanned 88 TSX files and enumerated 236 button and 151 link declarations across shared, routed and fixture UI. Those are source counts. Repeated rows, roles and data create more rendered instances.

The review used Hallmark's visual and theme criteria, Impeccable's critique, shape and hardening criteria, UI/UX Pro Max's interaction rules and the bundled Web Interface Guidelines. This was a single-context audit using those criteria. Impeccable's source detector returned no findings and its own live launch failed. The repository's Chromium harness ran 50 and 63 focused scenarios across phone and desktop, with ET/EN/RU coverage. Both focused runs passed.

Every mounted screen and its control family has a proposed disposition above. The rendered sample covers representative role and state journeys. Full manual activation of every data-dependent variant, assistive-technology review, real published content acceptance and physical venue checks remain release evidence. The existing local technical delivery and the redesign acceptance tasks are tracked in the [operations roadmap](roadmap/operations.md#app-redesign-delivery-order).
