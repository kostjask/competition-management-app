# ADR-035 Shared roster locks across events

Date: 2026-12-04

Status: Shared roster lock policy accepted. Reusable studio identity and the
transport changes described below are pending under P3-STUDIO-IDENTITY.

## Decision

Honor every active event lock that covers a shared roster change. For example,
when Event A has a locked final roster and Event B is open, a representative
can select existing dancers for an Event B entry. Editing a dancer's birth date,
adding a dancer or archiving a dancer changes the shared roster and must honor
Event A's lock as well as Event B's. Final checkpoints can cover the entire
active roster, including dancers who appear in no performance.

An event-scoped write starts with the requested event, an exact studio
registration and current authority. For a shared roster change, the same
transaction checks locks for the other active registrations that would consume
the change. An organizer grant applies to the event, fields and time it names.
Apply the existing scheduled and live source freezes to all affected events.
Pending, approved and application-locked registrations in nonterminal events
participate in the check. Rejected and cancelled registrations retain their
history. A global administrator's existing correction authority applies to
the requested event. Other affected events still require their own editable
window or roster grant.
Evaluate eligibility using each event's own age reference date and rules.
Dancer photos are outside the final roster manifest and keep their own media
authority and stage checks. Names, birth dates and active roster membership
affect the manifest.

When a permitted write changes the inputs to multiple editable checkpoints,
advance each affected current checkpoint in the same transaction. Keep immutable
receipts, participant snapshots, scoring evidence and saved result revisions.
An operation retry must check current authority and use the exact saved operation
receipt. A later roster edit for Event B cannot change Event A's saved evidence.

Once an event is terminal, its history uses captured event values. An ended,
finalized or cancelled event may release its effect on shared edits once the
affected retained reads are wired to their correct historical sources. The
performance register and schedule use the exact current performance revision
for withdrawn entries and terminal events. An exact capture must agree with the
performance's ownership and archive state. Missing evidence leaves the studio
label and participant details unavailable. Checkpoint receipts and results
retain their own captured revisions. Editable entry contexts remain current
workspaces and terminal contexts omit the shared studio label.

The alternative is to edit a separate roster version for each event. That would
allow a change for Event B while A remains locked. It would also require event
roster copies and explicit ownership of version selection across entry, schedule,
review and history. Today's final receipts protect submitted evidence. They cover
a different purpose from an editable per-event roster.

## Shared profile implementation direction

Competition-facing shared profile edits must honor the applicable profile and
source locks of every active event they affect. Require current studio authority
for that shared change. A pending application can update its event-specific
information without overwriting shared profile values or reopening organization
approval used by another event. Organization approval remains a global decision
and each event registration keeps its own decision and revision.

A shared profile command needs an organization-level revision and an audit
subject identified by studio ID. Reconcile all affected event roles in the same
transaction when the organization loses approval or is archived.
[ADR-036](036-versioned-studio-profile.md) records the implemented commands,
notification ownership and remaining cutover checks.

## Schema and access migration

1. Audit the legacy studio's stored event, registrations, decisions, invitation
   links and retained performance ownership. Backfill a missing registration as
   `PENDING` when a studio has no registrations and its stored event is the only
   relationship. Preserve every existing row. A registration for another event
   requires provenance review before it can establish authority.
2. Move event-scoped access to the exact studio registration and its event.
   Cover application review and notices, organization approval and access
   reconciliation, roster and image writes, performance/entry scopes, and private
   music. Replace the singular event field in studio profile consumers with an
   explicit registration context where the operation is event-scoped. Preserve
   current owned profile reads and avoid choosing an arbitrary event.
3. Keep the compound performance-to-registration key and both participant
   membership keys. Repoint the redundant performance-to-studio event foreign key
   to the studio ID. Bind a studio-scoped invitation with an event to the matching
   registration. Confirm every retained invitation can satisfy its replacement
   relationship before dropping the legacy key. Membership feature policy stays
   with P5-MEMBERS.
4. Define the shared profile write boundary. One application's revision cannot
   acknowledge a global organization change for every event. Specify which
   shared fields affect verification or competition data, how affected decisions
   and derived access are reconciled, and how organization archival is audited
   across events. This requires an explicit contract before removing the legacy
   event column.
5. Rehearse schema parity, retained approvals and historical reads with more than
   one registration. Require the exact requested registration, prevent access
   through unrelated membership, and verify that an open event and one event's
   reopen never bypass another event's lock. Review or explicitly resolve any
   contradictory retained associations on the intended target before cutover.
   The reusable application chooser remains P5-REUSE.

[ADR-001](001-studio-identity-and-event-registration.md) owns studio identity.
[ADR-023](023-entry-history-and-calendar-dates.md) and
[ADR-025](025-entry-submission-lifecycle.md) own entry history and checkpoint
receipts.
