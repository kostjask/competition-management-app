# Representative entry context

`GET /api/v1/events/:eventId/studios/:studioId/entry-context` supplies S09/S10
read-only configuration without granting `event.manage`. Optional query
`performanceId` selects one active entry belonging to that exact event and
studio. Unknown query keys return 400.
The backend resolves the exact registration and reads its event for permissions
and edit availability. The match to the legacy studio event is required during
the studio identity migration.

| Actor and scope | Entry-context read | Editor decisions |
| --- | --- | --- |
| Signed-out caller | 401 | Sign in before opening the editor. |
| Representative with event or global `performance.manage`, active membership and both approvals | 200 for the studio's own event. The active studio and registration must match the path. | Use `writableFields` for current edit availability. Editing `roster` additionally requires event or global `dancer.manage`. |
| Representative with missing permission, membership or either approval | 403 | Return to the application or sign in with the intended account before requesting the context again. |
| Global administrator | 200 for an active studio with its matching registration, including during approval review. | Stage checks still apply to entry and roster writes. Configuration writes use the dedicated organizer APIs. |
| Authorized caller with a mismatched or missing parent or selected entry | 404 | Reload the exact studio and event from the current application or organizer view. |

`EntryContextSchema` contains the exact event/studio IDs and display names,
event-local `ageDate` and `timeZone`, `options` for selectors, nullable checkpoint
`settings`, current `writableFields`, and structured FINAL draft `issues`.
The shared `studioName` is null for a finalized, ended or cancelled event.
Captured names belong to the individual performance revision or receipt.
Bind selectors to the option IDs. Different events may use identical labels.
Use the authorized application, roster and checkpoint resources for contacts,
approval decisions, participant details and receipts.

Availability uses the stage, deadline, early-lock and correction guards. Locked
editors can still read their options. A grant limited to one performance unlocks
only fields for that selected entry. Every write rechecks current authority,
relationships, revision and policy. Organizer configuration endpoints retain
their existing permissions.

The `roster` field uses the same shared-roster guard as dancer writes. An
additional active event registration can remove that field from edit availability.
Performance fields continue to use the exact requested event's policy.

Draft issue reasons cover required fields, nomination combinations, active
participants, event-local age/birth dates, participant counts and effective
duration limits. For unconfigured legacy events, `settings` is null and this
configured-policy issue list is empty. An empty list does not acknowledge
submission, music readiness or eligibility. The existing checkpoint service
remains the final validation boundary.

`ageDate` is a calendar date in the event's zone. An event starting at
`2026-03-28T22:30:00Z` in `Europe/Tallinn` uses `2026-03-29` for completed age.
Application and checkpoint cutoffs use offset-bearing instants. During Tallinn's
autumn clock change `2026-10-25T03:30:00+03:00` and
`2026-10-25T03:30:00+02:00` are different cutoffs. Dancer birth dates remain
calendar dates, including February 29. [Calendar rules](../adr/023-entry-history-and-calendar-dates.md) · [Application approvals and cutoffs](registrations.md#established-application-lifecycle).

Browser routes are `/app/events/:eventId/studios/:studioId/dancers` and
`/app/events/:eventId/studios/:studioId/performances`, with `/new` and
`/:performanceId/edit` children. Approved application pages and organizer review
link to those scopes. Existing organizer entry review/configuration remains at
`/app/admin/events/:eventId/performances`.

The roster uses [revisioned dancer writes](dancers.md). Entry creation retains
its frozen creation operation, nullable unscheduled draft and authoritative
acknowledgement. The editor sends only currently writable fields, reconciles an
uncertain response before retrying, and requires explicit server/local comparison
after a stale revision. Native checkbox search/counts, inactive participant
removal, saved issue links and refresh retain local selections. Withdrawal and
restore use the existing immutable lifecycle operations. For the next studio
action and server acknowledgement use [checkpoint review](entry-workflow.md#checkpoint-status-and-next-action).
Music retains its [own confirmation and acceptance](music.md).
