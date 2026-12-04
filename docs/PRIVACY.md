# Privacy and data lifecycle policy

Updated: 2026-10-25. P2-PRIVACY technical policy. No automatic cleanup is enabled.
Current development rows are disposable under AGENTS; reassess before real data.

## Purpose and authorized viewers

Collect account identity and credentials for access; studio contact details only
for application management and billing; dancer name/calendar birth date only for
roster/eligibility; optional raster photos only where a documented workflow needs
them. No identity merging based on names, birth dates or editable contact email.

Account owners can inspect/update their own supported onboarding/profile context.
Active studio members see their authorized studio data subject to event scope,
approval and stage. Event staff access is limited to their assigned event/task;
judges need scoring/assignment data, not private billing/contact payloads or a
complete birth-date/photo export by default. Controlled global administrators
handle access and approved support/export requests. Contact email alone proves
no membership. Upload ownership/content and private retrieval are now enforced
under [ADR-015](adr/015-image-boundaries.md); scoped-admin bypass is corrected
locally. Actual deployment provenance, provider/cleanup and organizational policy
review remain separate release gates.

Public output must use approved minimal publication DTOs. Birth dates, contact,
billing data, private upload paths, account details and audit records are never
implicitly public. Do not repurpose operational data for marketing or analytics.

Studio/festival CMS content is a separately reviewed publication purpose under
[product scope](PRODUCT_SCOPE.md): explicitly approved business contacts,
teacher/judge biographies, selected artwork/media and archive documents may be
public. Operational contact/account/participant records remain private by default;
review archive documents and media rights/consent before migration/publication.
No student registry, CRM or enquiry-form storage is included. Draft/private preview
and public-cache/unpublish/asset-retention rules are defined by ADR-026's model
design and enforced by [the shared CMS](api/content.md). Source revisions/audit
remain retained; ordinary unpublish does not promise physical deletion. Revocation
retires bytes through durable cleanup and does not auto-restore publication.

## Storage, logs and delivery

Store password hashes and purpose-bound link digests only. Raw link secrets may
exist transiently in trusted delivery adapters, never ordinary DTOs/logs/audits.
ADR-014 permits encrypted transport payloads in the private email queue under a
separate AES-256-GCM key. Clear ciphertext after provider acceptance, token
invalidation or expiry on the next worker pass; stop dispatch attempts at the
23-hour deadline and retain only safe receipt metadata after finalization.
Worker downtime and backup retention can extend encrypted payload residence;
operators must review those periods before real data use.
Review-delivery receipts retain an internal account recipient reference and retry
supersession time to enforce active membership and preserve accepted deliveries.
These fields follow the private transport/history retention policy and are omitted
from application DTOs. Superseding an expired attempt clears its encrypted body
atomically with the replacement intent under ADR-021.
Back up that key through secret management, restrict operational queue access and
disable provider link/open tracking for identity mail. This explicit transport
secret lifecycle does not authorize general account/draft/audit cleanup.
Audit metadata is allowlisted and excludes private payloads (ADR-012). Send only
the recipient's required localized template data. Do not infer their language
from the inviting administrator's UI. Provider credentials stay in managed
configuration; provider delivery failures must not leak recipient/token data.

Application HTTP logs use generated request IDs and fixed route groups. The log
excludes all request URLs, headers, payloads, network addresses and exception
details. Request correlation does not identify an account or recipient.
Apply the same data boundaries to hosted ingress and monitoring collectors.
[Health and operational logs](STAGING.md#health-and-operational-logs).

Revisioned roster commands retain immutable private dancer acknowledgements in
`DancerOperation`: actor/studio/dancer identifiers, normalized command digest,
acknowledged revision, calendar birth date and name DTO. They prevent duplicate
creates and reconcile uncertain responses without identifying dancers in logs or
audit metadata. They are not public DTOs or a general roster-history endpoint.
These records and backups inherit the private history access/retention policy;
no automatic retention/erasure period or permission to remove history is added.

Files stay outside PostgreSQL. Treat names/URLs as private unless the publication
policy explicitly authorizes public use; P2-BOUNDARIES-UPLOADS/P8-MEDIA must enforce
content, ownership, retrieval and replacement lifecycle. Strip unnecessary image
metadata in the delivered media workflow. Backups and exports inherit the source
access and retention policy; never commit private fixtures/uploads or dumps.

## Retention and removal

Operational defaults for owner review before introducing retained real data:
review abandoned unsubmitted onboarding drafts after 90 inactive days and audit
records after 365 days. These are review thresholds, not automatic deletion or a
claim that all records may legally be erased then. Approved applications, entries,
scores and published calculations need their event/history obligations and
privacy-minimal snapshots decided by their owning tasks. Active accounts and
legitimate roleless applicants retain access and recoverable work. Never delete
or deactivate roleless/unverified users merely because they lack an approved role.

[ADR-023](adr/023-entry-history-and-calendar-dates.md) limits saved performance
snapshots to entry/owner display identity, participant names/calendar birth dates
and the rules needed to explain eligibility. They exclude contacts, billing,
photos, storage paths and scores. History access follows current event/owner
authorization; removal of access does not erase historical evidence. No automatic
retention or erasure period is introduced; organizational review remains required
before real data use. Legacy baselines never claim unknown original authors/times.

Withdrawal/restoration retains immutable actor-bound operation records with the
performance ID/revision, action, UUID, request digest, server time and a private
reason (at most 1,000 characters). Reasons stay out of URLs and public DTOs; avoid
entering unnecessary personal information. Withdrawn history remains private and
requires current event/studio authorization. Restoration never erases prior
withdrawal, receipts or score evidence, and introduces no retention/erasure policy.

Revoking a pending invitation, removing accepted access, archiving a studio/entry,
disabling an account and erasing personal data are separate operations. Retain
judge/score and approval history during access removal. Soft deletion is not
erasure. Expired/consumed link history can support security/audit needs without
retaining raw secrets. No scheduled cleanup or bulk repair is authorized by this
policy alone; review scope, retention, backup effects and actor/history references.
ADR-015 covers cleanup of superseded operational image keys. The worker preserves
files still referenced by retained rows, including archived studios and dancers.

## Responsibilities and requests

The operating organization owns purpose/access/retention approval and appoints an
authorized privacy contact before external release. Event organizers review
event-scoped exports/corrections; studio representatives maintain accurate roster
and contact data; technical operators enforce access, protect backups/providers
and execute approved retention/erasure work with evidence. Verify requester
identity and authority before any export, correction or deletion. Limit exports
to that subject/authorized organization; exclude other users, secrets and private
audit/provider internals. Record the request/action with privacy-safe audit IDs.

No public export/delete endpoint is introduced here. Existing accounts, memberships,
credentials and ownership are preserved. Unresolved jurisdiction/organizational
retention obligations and human policy review remain operational release gates;
they are not resolved by technical fixtures or by this policy file.
