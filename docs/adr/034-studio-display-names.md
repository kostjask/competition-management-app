# ADR-034 Studio display names

Date: 2026-12-04

Status: Accepted for the P3-STUDIO-NAMES implementation.

## Context

The partial global unique index rejects distinct studios that use the same
name, even when they apply to separate events. Scoping uniqueness by event or
location would still prevent separate organizations in one city from applying
to the same event. Contact details can be shared or change over time.

## Decision

- Studio IDs identify organizations. Registration IDs and the studio/event
  pair identify applications. A display name, location or contact value carries
  no ownership, membership or approval authority.
- Active and archived studios can share display names. An application or
  profile rename validates the submitted text and current write authority.
  Accepting a shared label leaves every other record and decision intact.
- Application retries use the existing actor-bound operation ID and payload.
  Distinct authorized create operations may produce separate pending records
  even when their submitted details match. Reapplication uses the existing
  studio and registration IDs.
- Organizers can find same-name applications by name, location or studio
  reference within their event queue. They review the specific application,
  compare its authorized profile details when needed, and decide each approval
  independently. Identical details alone grant no authority to combine records.
- Application and organizer entry selections show location and a studio
  reference when several visible studios share a display name. A short reference
  uses the last eight characters of the studio ID. If those collide, use the
  full IDs. Applicants see references for records already visible to their account.

## Rollout

Drop the SQL-only unique index with a forward migration. Preserve studio IDs,
names, registrations, memberships, approvals and retained history. Verify
existing-data upgrade and fresh catalog parity. The demonstration seed uses a
fixed studio ID. A disposable database seeded by older versions can acquire a
new demonstration row on the first reseed. Before restoring the old
index, review any exact active-name duplicates created after deployment. An
index rebuild can refuse those duplicates. Prefer a forward fix or the
coordinated database restore procedure if rollback is necessary.

[ADR-001](001-studio-identity-and-event-registration.md) still owns reusable
studio identity and event scope. Studio restoration needs its own authority and
history rules.
