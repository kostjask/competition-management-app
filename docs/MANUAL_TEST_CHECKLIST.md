# Base app manual test checklist

Follow the sections in order for a full rehearsal. The main journey runs from
event setup through private results. The website section can also run on its
own. Check a box after observing the expected result. Record each failure or
blocked check with the section and step, role, browser, expected and actual
behavior, and a request ID if available. Keep credentials, token links and
private records out of evidence.

## 1. Prepare the rehearsal

- [ ] Follow [local setup](../README.md#local-setup) against a verified disposable
  database. Use the existing environment files if already configured. Apply
  migrations and seed before starting. Confirm
  [API health](http://localhost:4000/health) returns 200 with `status: ok` and
  [the workspace](http://localhost:5173/app) loads. Keep development auth off.
- [ ] Open separate browser profiles for the organizer, studio A, studio B, one
  moderator and two judges. Use a signed-out window for public and guest checks.
  The [development seed](../apps/api/prisma/seed.ts) provides a local organizer
  login and a representative with a pending application on the demo event. Use
  a fresh event and fresh studio accounts for the complete lifecycle.
- [ ] Use test inboxes you control on an approved mail-enabled rehearsal
  environment for verification, password reset and invitations. The default local
  fake sends no email. With fake mail, use the seeded accounts for available
  checks, mark steps requiring links as blocked, and use the synthetic browser
  suite as separate evidence. See [email settings](ENVIRONMENT_CONFIGURATION.md).
- [ ] Use the following sample data. Pick new names or suffix them with the run
  date when repeating a rehearsal.

| Fixture | Suggested values |
| --- | --- |
| Event A | QA Dance Express. Day 1 is tomorrow in Europe/Tallinn, 10:00–18:00. Day 2 ends at 18:00. Add a synthetic venue, city, country and organizer contact. |
| Event B | QA Other Edition. Use different dates and a separate event ID for direct-link and default-edition checks. |
| Entry setup | Contemporary, Juniors (11–15), Solo with one dancer and a 180-second maximum. Enable BASIC and FINAL before the first application. Choose entry deadlines that remain open through testing, or explicitly leave them unset. |
| Roster and entries | Two synthetic dancers aged 13 and 14 on Day 1. Create two solo entries, `QA Blue` and `QA Gold`, with one different dancer each and 60 seconds each. Keep both in the same nomination. |
| Media | A small synthetic JPEG/PNG/WebP; two short valid PCM WAV or MP3 clips; a text file renamed to `.wav` for rejection. |
| Schedule and rubric | Main stage, Morning session on Day 1 at 10:30, 30-second buffer and no required dancer rest. One criterion, Technique, range 0–10, step 0.5, weight 100%. Assign the moderator to the session and both judges to its panel. |

## 2. Accounts and workspace

1. [ ] Open the workspace as a guest. Open a protected event or task link.
   **Expect** a sign-in prompt. After signing in as an authorized user, verify
   the original event/task opens. Sign in once with a wrong password and check
   that a readable error appears before retrying with the correct password.
2. [ ] As studio A, use **Sign up** with studio intent and a new test inbox.
   Try a missing required field, then complete signup. **Expect** field feedback
   and a verification prompt. Try continuing before verification, then open the
   delivered verification link and continue. **Expect** a verified account with
   an application path. Repeat signup for studio B.
3. [ ] Request a resend from a pending test account. If testing an incorrect
   signup address, use the correction form and open the link sent to the
   corrected inbox. For a spare verified account, request a password reset,
   set a new password, and try the same reset link again. **Expect** neutral
   request feedback, a consumed-link state, and sign-in with the new password.
4. [ ] Update available profile fields and choose a date order. Reload and
   check the saved values and event/cutoff dates. Change among Estonian,
   English and Russian on the same task and try Day, Night and device
   appearance. **Expect** the same task and the chosen preferences after reload.
5. [ ] Open two tabs in one browser profile and sign in to the same test
   account in another profile. Use ordinary sign-out in the first profile and
   retry protected reads in all three tabs. **Expect** sign-in in both tabs of
   the first profile and continued access in the second. Sign back in and
   repeat with the account-wide sign-out action. **Expect** both profiles to
   require sign-in on their next protected read.

## 3. Organizer event and competition setup

1. [ ] As organizer, open **All events**, create event A and leave it in
   pre-registration while configuring it. Try reversed dates or a cutoff after
   the start first. **Expect** validation while retaining the other fields.
   Correct the values, save and reload. Verify saved venue, time zone and times.
2. [ ] Open **Setup**, add a source description and one translation; preview
   the third language to check fallback. Upload valid artwork and compare the
   saved event detail. Try an unsupported image. **Expect** a clear rejection
   and the previous artwork to remain.
3. [ ] Configure the entry options and BASIC/FINAL rules using the fixture
   above. Verify the saved nomination, credits if enabled and deadlines after
   reload.
4. [ ] Attempt to open registration with a required readiness field missing,
   then complete venue, city, country and organizer email. Review and confirm the
   stage change. **Expect** saved readiness, a registration-open stage and an
   available application action in the signed-in event detail. Pre-registration
   can also permit applications, subject to the saved policy.
5. [ ] Create event B. Select event A as the current **Dance Express** workspace
   edition on the organizer dashboard. Reload and verify the edition and its
   stage-specific action. Open event B from **All events** and verify its name
   and event navigation, then return to the dashboard. Temporarily clear the
   selection to check the empty landing, then restore event A.

## 4. Studio applications and organizer review

1. [ ] As studio A, open event A and start an application. Enter a studio
   profile, representative/contact information and the initial planning
   estimates for the actual event dates. Save a draft and sign back in through
   **My applications**. **Expect** a link back to the same saved details.
   Complete the form and submit. **Expect** status for the exact studio and
   edition, with organization and event application decisions shown separately.
2. [ ] As organizer, use event A's pending review links, open studio A and
   approve only the organization first. As studio A, reload the status.
   **Expect** the event decision to remain pending and the entry editor to
   remain unavailable. Make a separate decision on the event application;
   verify each review history and, with active mail, the delivered notice.
3. [ ] Exercise a correction before approving both decisions. Return an
   application decision with a reason and the appropriate edit permission,
   verify the reason as the applicant, correct the submitted data and use the
   available resubmission path. Save adjusted planning estimates when offered
   and compare the organizer estimate history. Finish with both approvals.
4. [ ] Reload **My applications** and the Dance Express landing as studio A.
   **Expect** entry and status links scoped to the approved studio. Submit a
   separate application as studio B; keep it pending for scope checks. On studio
   B, exercise cancel and reapply while the window permits it. Confirm the
   current status and retained history where visible.
5. [ ] Open studio A's entry link as studio B and as a guest. **Expect** access
   denied or sign-in, with no studio A records. Open event B's workspace and
   confirm event A's application is absent. On a spare event, check that a
   passed cutoff or closed application stage prevents new applications.

## 5. Roster, entries, music and submission

1. [ ] As studio A, open the approved entry workspace, then **Roster**. Add the
   two dancers, edit one and reload. Add a spare unused dancer and archive
   that record. **Expect** the edited roster to persist and the archived dancer
   to be absent from active participant choices. If testing photos, add a
   synthetic image and verify unauthenticated access to its copied URL is denied.
2. [ ] Create `QA Blue` as an incomplete draft, return to the entry list, search
   for it and reopen it. Complete both entries using the fixture data. Check
   that an incomplete entry blocks the applicable checkpoint. Try a FINAL
   submission with an ineligible age or a duration above the limit, then
   correct it. **Expect** the blocker to identify the affected entry or field.
3. [ ] As organizer, open the studio's application detail and follow its music
   link. Expand music configuration and allow PCM WAV and MP3, set a 5 MiB
   and 90-second limit, and enter a future UTC deadline and later exception
   deadline. Reload and verify the policy. As studio A, search for `QA Blue`
   and open its editor, then open **Music** from the editor and create a track.
   Verify the event and studio heading and the linked-entry state. Open Music
   from `QA Gold` to verify it does not offer `QA Blue`'s attached track.
4. [ ] On `QA Blue`, upload and play the first clip. Try the renamed text file
   as a replacement, then replace with the second valid clip. **Expect** invalid
   replacement to retain the first clip and successful replacement to show the
   second as current. Close Music back to the editor and return to the list.
   Also open Music from the filtered list and close it to check that search,
   state filter and studio are preserved.
5. [ ] Confirm the current track as the representative, then accept it as
   organizer. Verify the displayed states, reload and play the accepted
   version as an authorized user. Open the copied audio URL in the guest and
   other-studio profiles. **Expect** private audio to be denied. If checking a
   correction, reopen the track with a reason and a valid expiry, then replace,
   reconfirm and accept it. Repeat for `QA Gold` if needed for your rehearsal.
6. [ ] Open checkpoint review and submit BASIC, checking the studio-wide
   preview, confirmation and saved receipt. As organizer, accept BASIC in the
   entry register. Submit FINAL after fixing blockers, then accept FINAL as
   organizer. **Expect** separate receipts, saved history and locked fields.
   Check application and music status independently when each checkpoint changes.
7. [ ] In organizer entry review, reopen a specific FINAL field with a reason
   and future expiry, such as duration on `QA Blue`. As the representative,
   verify the named field is editable and an unrelated locked field or entry
   remains locked. Make the correction, resubmit, and accept the current
   revision as organizer. Compare the earlier and current receipts.
8. [ ] In the organizer entry register, find both entries using title, studio
   and state filters. Compare saved history and studio/checkpoint identity.
   Exercise withdrawal and restoration on a spare draft before the studio-wide
   submission, or during an explicitly authorized correction window. Verify
   the restored record has the same identity and retains its history. Finish
   with both intended entries accepted and eligible for scheduling.

## 6. Staff assignments

1. [ ] In event A's **Staff** screen, invite two judges and a moderator to
   controlled test inboxes. Check the names, roles, event and pending status
   in **Staff** and **All invitations**. Invite one existing verified account
   and one new account to cover both paths.
2. [ ] Open an invitation as a different signed-in user and verify that account
   cannot accept it. Use the intended inbox/account, finish any required
   profile or verification, and explicitly accept. **Expect** a matching
   staff assignment. Reopening an accepted link must leave a single assignment.
   Verify each staff workspace after assigning the session and panel in section 7.
3. [ ] On a spare invitation, revoke while pending and open the original link.
   **Expect** a terminal state and no assignment. Keep the two judges and
   moderator active for the live run. Perform the removal check in section 9.

## 7. Schedule and scoring setup

1. [ ] Move event A to data review. Open **Schedule** and add the stage and
   session in the fixture, and select the accepted moderator in the session
   settings. Add or generate a queue for the two accepted entries.
   Move an entry with the keyboard controls, preview, then cancel. **Expect**
   the edited draft to remain and the saved schedule to stay at its previous
   revision. Review the event-wide preview, confirm and save. Reload, then
   compare the saved queue, times, revision and print view.
2. [ ] Try a conflicting draft on a spare session, such as overlapping
   performances with the same dancer. **Expect** a preview blocker. Remove the
   conflict and verify that both eligible performances remain scheduled in the
   intended order before proceeding.
3. [ ] Open **Scoring**. Build the fixture rubric, bind it to Contemporary and
   select both assigned judges for the saved session panel. Try a step of 0.3
   before correcting to 0.5. Review and confirm the scoring setup. **Expect**
   the invalid step to be flagged and the saved version, binding, panel and
   readiness to persist on reload.
4. [ ] In **Setup**, review the move to Scheduled and confirm. Exercise the
   LIVE readiness gate before all scoring prerequisites are satisfied if using
   a spare setup. **Expect** missing prerequisites to block the transition.
   With the intended saved schedule and scoring ready, confirm **Go live**.

## 8. Live moderation and judging

1. [ ] As moderator, open Dance Express or **My assignments** and select event A
   and its session. As each judge, open the scoring workspace. Before starting
   the queue, verify the waiting state. Start the session as moderator.
   **Expect** the first current and next performances, required-sheet count,
   and the same current performance on both judge devices after polling.
2. [ ] On the first sheet, try a blank or off-step score, then enter a valid
   score. Wait for the saved-draft acknowledgement and reload. Review, cancel
   once, then review and submit. **Expect** the correct score on the same sheet
   after reload, an explicit locked state after submission, and no peer scores.
3. [ ] Try regular advance before the second judge submits. **Expect** a blocker.
   Submit the second sheet, verify 2 of 2 locked on the moderator console and
   advance once. Before finishing, open **Results** as the organizer and check
   that incomplete sheets or queue state block calculation.
4. [ ] During a running session, pause and resume the queue and inspect the print
   handoff. **Expect** stage/session, current/next entry, count and last-read
   revision/time to match the acknowledgement. On a separate rehearsal item,
   exercise reasoned skip and organizer requeue, or organizer sheet reopening
   followed by judge correction and resubmission. Check the changed readiness
   and retained history.
5. [ ] While a judge is editing or the moderator is operating, go offline with
   the tab open. Check the offline guidance and stale/read-only state. Reconnect,
   compare against the current server state and reconcile any uncertain write
   before retrying. **Expect** retained in-tab work on the original sheet or
   action, and a single acknowledged operation. Use the
   [venue rehearsal runbook](LIVE_REHEARSAL.md) for cross-device timings,
   lost-response cases and the stage lead's pause-and-verify procedure.
6. [ ] Score and lock the second entry with lower values. For example, use 8
   and 9 for the first entry and 6 and 7 for the second. Verify the queue
   finishes after the last eligible advance.

## 9. Private results and access removal

1. [ ] Open organizer **Results** after finishing the queue and select the
   fixture's category, age group and format. Match the first and second ranks
   to the scores from section 8 and check the locked-sheet counts. With a
   spare group, try equal totals or a valid zero and inspect the tie or score.
2. [ ] Save the calculation and reload its history. Open finalization review,
   verify the saved revision and evidence, then cancel once. **Expect** the
   event to remain LIVE. Reopen review and confirm the exact revision.
   **Expect** an acknowledgement and the event stage to become Finalized.
3. [ ] Open the saved results as a judge, moderator, studio and guest.
   **Expect** access denial or sign-in. If the event has a published edition,
   open its public results page and verify it contains only published archive
   material or an empty state. A private calculation has no publication action.
4. [ ] After results review, remove a staff assignment with the named person,
   event and role in the confirmation. Refresh their original task URL and
   assignment list. **Expect** immediate denial on the next protected read,
   the removed assignment absent from current work and previous results
   history retained. Check an existing assignment in event B where available.

## 10. Content management and public sites

1. [ ] For an isolated local run, start the
   [content rehearsal](CONTENT_EDITOR_VALIDATION.md#local-rehearsal-setup) and
   use its printed organizer and public URLs. Keep the runner open. To exercise
   independent defaults, use two editions in the same rehearsal instance,
   with at least one linked to a competition event.
2. [ ] As organizer, open **Studio website**. Edit a source and translations,
   add synthetic class, teacher, timetable and joining/contact content, and
   attach an approved-for-rehearsal image with alternative text. Save a draft
   and preview each language. Open publication review and cancel. **Expect**
   the guest page to retain the previous publication throughout these steps.
   Review again, confirm the exact revision and verify the new guest view.
3. [ ] In the guest profile, follow Find a class through class and teacher
   links, a timetable slot and joining/contact. Check language switching,
   links, image alternatives and an omitted translation's fallback. Repeat
   a key route on a phone and with JavaScript disabled.
4. [ ] In **Dance Express content**, create or copy an edition draft and link
   the intended event. Review dates, venue, rules, judges, contact and the
   registration choice in preview. If copying, verify it is a separate draft
   with its own edition identity and participant, score and approval records
   stay with the original event. Publish only rehearsal content. As a guest,
   verify scoped edition links and a published registration action whose
   destination matches the configured decision and event.
5. [ ] Choose the published edition for the **Dance Express homepage** in the
   content index. In the signed-out profile, open the ET, EN and RU roots
   and check that all feature the selected edition. Set or keep a different
   signed-in workspace edition and verify each selection independently.
   Clear or withdraw the featured publication. **Expect** a general public
   homepage and the same signed-in edition on the next read.
6. [ ] Change the linked event's registration policy after publication and
   revisit registration/rules as a guest. **Expect** a superseded action or
   rules to be withheld until reviewed and republished. Check a published
   archive document against its edition and document language.
7. [ ] Try opening a CMS editor or private preview as a studio account and
   guest. **Expect** denial or sign-in with no draft content. Unpublish a
   synthetic document or asset and reload in the guest profile. Verify the
   withdrawn content is unavailable and check sitemap entries for the affected
   public pages. Close the local runner with Enter when finished.

## 11. Repeat representative checks across devices

- [ ] At a narrow phone width (320–390 px), tablet and desktop, repeat one
  approval, one entry or upload, one live action and one publication review.
  Cover ET/EN/RU and Day/Night. Verify primary controls, validation and
  confirmation stay readable and reachable without horizontal page overflow.
- [ ] Using Tab, Shift+Tab, Enter and Escape, check the skip link, visible
  focus, event menu, a form error, and a confirmation on each major journey.
  Verify focus stays usable when a confirmation closes or delayed content loads.
  With the intended screen reader, check task headings, form labels, save
  acknowledgements and connection status announcements.
- [ ] Edit the same rehearsal record in two organizer tabs. Save in one, then
  submit the stale draft in the other. **Expect** a conflict, preserved pending
  input where supported, and an explicit comparison before replacing or
  retrying. Repeat one protected deep link after session expiry and verify
  sign-in preserves the original task.
- [ ] Record any environment-dependent checks still open, including real mail,
  venue devices and connectivity, and hosted publication or access checks.
  Use the [release gates](../DEVELOPMENT_PLAN.md#milestone-gates) for sign-off.

## Automated companion checks

For one synthetic edition, follow the same event, studio and performance
through sections 3 to 9. Use the private workspace to verify each handoff.
The [scoring baseline](../scripts/check-scoring.cjs) uses one event for sections
4 to 9, starting with a verified account and assigned staff. It checks access
after each approval and follows the submitted performance ID and accepted
track version through private finalization.

| Sections | Existing checks | Verify across the handoff |
| --- | --- | --- |
| 2 to 4 | applications.spec.ts synthetic signup, check-public-onboarding.cjs and check-application-review.cjs | The verified account opens the approved studio in the selected event. |
| 5 | check-music-delivery.cjs and check-entry-workflow.cjs | The submitted performance keeps the intended track and both receipts. |
| 6 to 7 | check-staff-access.cjs and check-schedule.cjs | The approved entry appears once in the schedule and assigned staff see the correct event. |
| 8 to 9 | judge.spec.ts, moderator.spec.ts and check-scoring.cjs | The scheduled performance reaches the assigned panel and its reviewed private result. |

Verify signup, staff invitations, browser navigation and playback separately.
Use the [venue runbook](LIVE_REHEARSAL.md) for live-device recovery.

Run from the repository root in PowerShell. These exercise automated fixtures.
Record manual observations separately.

```powershell
pnpm.cmd test
pnpm.cmd exec playwright install chromium
pnpm.cmd test:browser
# With the Compose PostgreSQL service running, check one event first.
pnpm.cmd test:entry-foundations
# Then run the full migration and API baseline.
pnpm.cmd test:baseline
```

See [testing commands and fixtures](TESTING.md#workspace-checks) and
[PostgreSQL isolation](TESTING_REFERENCE.md#postgresql-checks) for prerequisites and
focused runs.
