# ADR-036 Versioned studio profile commands

Date: 2026-12-05

Status: Profile commands and application clients implemented for
P3-STUDIO-IDENTITY. The relationship cutover remains pending.

## Context

The current profile, contact and organization approval commands can consume
the application revision selected through `Studio.eventId`. With multiple
applications, an update shared by Events A and B could be acknowledged using
only Event B's revision. Using one application's revision for all profile
writes would also require picking a canonical application and moving that
authority as events close. Use a studio revision independent of every
application revision.

## Profile commands

Migration 55 adds a positive `Studio.revision`, initialized to 1 while preserving retained
approvals or application revisions. Include it in private studio reads and in
event review DTOs alongside the registration revision. Keep a single route per
operation. The target commands are:

| Route | Request in addition to `operationId` and `expectedRevision` | Authority |
| --- | --- | --- |
| `PATCH /studios/:studioId` | Nonempty subset of name, country, city, director name, director phone and invoice details | Global administrator or eligible active owner |
| `PATCH /studios/:studioId/approval` | Organization status and semantic reason for rejection | Global administrator |
| `DELETE /studios/:studioId` | Revisioned archive command | Global administrator or active owner with studio management authority |

Studio management authority requires active membership and global
`studio.manage`, or that permission for an exact approved registration in a
nonterminal event. Active verified owners may correct
an unverified studio during an open pending or approved application's window,
including recovery after a rejection removed their role. Evaluate the shared
locks before applying the correction. The application workflow updates its
event-owned data and retains its own revision. Editing the shared profile is a
separate studio command. Representative contact updates remain member-scoped.
Image replacement uses the existing media contract.

Every command binds its UUID and normalized payload to the actor, studio and
action. In one serializable transaction, recheck authority and compare the
studio revision. A successful response acknowledges `operationId`, `studioId`,
`action` (`UPDATE_PROFILE`, `SET_APPROVAL` or `ARCHIVE`), `revision` and
`archived`. Retain the acknowledgement and
digest for retries. Saving identical normalized values records the receipt at
the current revision. Changed content under the same ID and stale new
commands return a conflict. After a PostgreSQL write conflict the server retries
the entire transaction once, with fresh authority and revision checks. An archive
retry may read the original receipt
through retained active membership or current global admin authority. A
receipt grants no access to the archived profile.

## Shared changes and review

| Changed field | Organization approval | Competition data |
| --- | --- | --- |
| Name | Return to PENDING and clear the previous reason | Included in basic and final entry captures |
| Country and city | Return to PENDING and clear the previous reason | Used in current application and owner lists |
| Director name, director phone and invoice details | Retain approval | Private administrative details |

Use the active registration set in [ADR-035](035-shared-roster-locks.md).
Representatives must honor each applicable event's profile window, including
its deadline. A name change respects every enabled basic and final checkpoint
lock. Existing performance and roster grants have their recorded scopes. When
a name change succeeds, advance the affected enabled checkpoints atomically
and preserve their submitted manifests. Scheduled and live freezes apply to
name changes, access removal and archive for every actor. Administrators may
correct profile fields outside representative windows. Applicable checkpoint
locks and source freezes still apply. Terminal events read their
captured performance, queue and result evidence.

Keep all registration decisions and review allowances on profile edits and
organization decisions. An event review decision submits both the current
registration revision and the studio revision it reviewed. Organization status
continues to determine derived access. On an approval change or archive,
reconcile event roles for the studio's active representatives across its
registrations in the same transaction. Retain a role if another qualifying
studio still supports it. Archive the organization by stable studio ID and
retain its registrations, memberships, entries, history and invitations.

Record profile changes, approval transitions and archival with `STUDIO` as
the audit subject. Keep changed field names, revision, actor and semantic
reason in audit evidence. Keep private profile values in their private record
and historical competition values in their existing captures. Role
reconciliation retains its event-scoped audit entries.

Queue one organization notice per studio and decision revision for active
verified member accounts. Each member receives a localized notice through the
existing delivery mechanism. Event notices remain registration-scoped. Extend
review-notice ownership to support a studio or registration subject.
Use `GET /studios/:studioId/review` for authorized members and administrators
to read studio-scoped history, and
`POST /studios/:studioId/review/:notificationId/retry` for administrator retries
of studio notices. Event review keeps its exact application scope. Retain old
organization notices with their original registration and revision. Display
organization and registration history with separate revision labels. Retry
uses the stored recipient account, current eligibility and the same notice.
Product contact fields have no notification authority.

## Cutover evidence

Deploy migration 55 before switching the API and web application together to the
studio revision contract. Keep the legacy event agreement until the relationship
cutover. The studio response identifies events through its registration
summaries. Member contact updates use the agreed registration's event for
permission and stage checks. Cover stale independent revisions, lost-response retries,
cross-studio and roleless authority, active locks, per-event role reconciliation,
one organization notice per revision, archive replay and preserved history.
Repoint the performance studio key to the stable studio ID and keep its
compound registration and participant keys. Bind each studio-scoped
invitation to the unique registration pair using its existing studio and event
columns. The bound-scope check continues to require both values for these
invitations. Staff invitations use their event and role relationships.
Validate the new keys before dropping the legacy ones. Use the
[identity rehearsal](../TESTING_REFERENCE.md#studio-identity-preflight) to verify the
replacement keys and audit the intended deployment before cutover.
