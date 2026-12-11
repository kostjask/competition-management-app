# Dancer contract

[API index](../API.md) · Paths are relative to `/api/v1` unless shown in full.

Dancer collection routes are `GET` and `POST /api/v1/events/:eventId/studios/:studioId/dancers`.
Item routes use `GET`, `PATCH` and `DELETE` at the same path followed by
`/:dancerId`. The earlier studio-only routes return 404 after authentication.
Authentication runs at the event mount. Every request needs an active studio
and its exact registration for the event named in the path. Body fields cannot
supply a different event or studio.

Non-admin access requires all of:

- `dancer.manage` permission for the requested event or globally.
- Active representative membership in that studio.
- An organization-approved studio and an `APPROVED` registration in that event.

The legacy `Studio.eventId` agreement still guards that registration during
the identity migration. Global administrators also need the exact registration
and can read its roster before approval.

These requirements apply to reads and writes. Reads remain available when event
stages prohibit edits. Unconfigured events allow representative writes in
`REGISTRATION_OPEN`, or in `DATA_REVIEW` with that registration's review allowance.
Configured events use the checkpoint policy below.

POST accepts trimmed, nonblank `firstName`, `lastName`, and calendar `birthDate`:

```json
{ "operationId": "123e4567-e89b-42d3-a456-426614174000", "firstName": "Example", "lastName": "Dancer", "birthDate": "2012-02-29" }
```

POST additionally requires a UUID `operationId`. PATCH requires that identity,
positive `expectedRevision`, and a nonempty subset of those fields. Names are
bounded to 200 characters. Unknown fields, including studio
IDs, event IDs, photos, and audit fields, are rejected. Calendar validation rejects
impossible dates and non-leap February 29. Birth dates must use `YYYY-MM-DD`;
timestamp strings are no longer accepted. Migration 34 stores native PostgreSQL
DATE; Prisma maps it to UTC midnight and HTTP keeps YYYY-MM-DD. Its preflight
audits all legacy rows, including archives, and refuses non-midnight timestamps
for reviewed repair instead of guessing a timezone. Midnight rows retain the
previously displayed UTC day. Leap days and database-session timezone independence
are tested. [ADR-023](../adr/023-entry-history-and-calendar-dates.md) defines completed
years on the event-local start date, with March 1 advancement for February 29 in
non-leap years. The shared calculation is implemented; submission eligibility
enforcement remains P3-ENTRIES, not these roster CRUD endpoints.

Create returns 201, list/detail/update return 200, and DELETE returns 204.
The shared dancer DTO contains only positive `revision`, `id`, `studioId`, `firstName`, `lastName`,
`birthDate`, and nullable `photoUrl`. Photo uploads and downloads use the roster's
event ID under the [image contract](images.md). The response omits private storage paths, audit fields,
and nonexistent creation/update timestamps. Frontend methods infer request/response
types from the shared schemas and validate incoming responses at runtime.

Every item operation verifies both dancer ID and studio ID, including for admins.
Missing or archived studios/dancers return 404. DELETE soft-deletes with `deletedAt`
and the authenticated actor's `deletedBy`; it keeps the row and its relations.
Archived dancers disappear from lists and cannot receive new read/edit/archive
operations. DELETE requires JSON `{ "operationId": "<uuid>", "expectedRevision": 1 }`.
It increments the revision and returns 204; restoration remains unavailable.

Migration 42 adds a positive row revision and immutable `DancerOperation` receipts
bound to actor, studio, dancer, action and normalized body digest. A stale revision
returns 409. Concurrent commands cannot both change the same revision. An identical
committed retry returns its original acknowledgement after current studio access
is rechecked, including an archive retry and a retry after a deadline. Changed
content, actor or target under the same operation ID returns 409. Receipts record
the acknowledged revision, not a claim about later concurrent changes. Refresh
the roster for current state. Uncertain browser requests freeze their exact body;
they do not create another dancer on retry.

Writes, roster-checkpoint invalidation, receipt persistence and non-personal
`DANCER_CREATED`/`DANCER_UPDATED`/`DANCER_ARCHIVED` audit are one serializable
transaction. A failed receipt or audit rolls back the write. Composite receipt
ownership, restrictive actor references and immutable/positive/action checks are
database-enforced. Names and birth dates remain private dancer/receipt data and
are excluded from audit metadata. Existing snapshots keep their historical data.
Migration 34's calendar semantics remain unchanged; migration 42 rewrites no
published migration or calendar value. Dancer errors use the global envelope.

Create, edit and archive check the roster rules for the requested event and
every other pending, approved or locked registration in a nonterminal event.
Each event evaluates its own deadline, early lock and studio-wide roster grant.
Scheduled and live events freeze roster sources for every actor. Administrators
keep their existing correction authority in the requested event and honor every
other event's lock. A denial uses the existing 403 `stageLocked` response.

An allowed edit advances each affected enabled FINAL checkpoint to draft in the
same transaction. Terminal event and inactive registration history retains its
saved evidence. See [ADR-035](../adr/035-shared-roster-locks.md) and
[entry context](entry-context.md) for roster availability and scope.
