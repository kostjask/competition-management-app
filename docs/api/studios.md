# Studio profile contract

[API index](../API.md) · See [ADR-036](../adr/036-versioned-studio-profile.md) for the profile revision and cutover decisions. Paths are relative to `/api/v1`.

`GET /studios` lists active profiles and `GET /studios/:studioId` reads one. A global administrator or active studio member can read an active profile at any event stage. Pending applicants can read their profiles before receiving a role. Missing and archived profiles return 404.

The studio DTO includes `id`, `revision`, `name`, `approvalStatus`, nullable `approvalReason`, `country`, `city`, `directorName`, `directorPhone`, `invoiceDetails`, `logoUrl`, `registrations` and `representatives`. Each registration summary carries its own `eventId`. Until cutover, visible registration summaries are limited to the agreed legacy event. Representative summaries contain `id`, `studioId`, `userId`, `name`, `email`, `active` and UTC `createdAt`. Profile reads include active members only. Billing and contact details are private.

## Versioned commands

Each command accepts a UUID `operationId` and positive studio `expectedRevision`. It returns HTTP 200 with `operationId`, `studioId`, `action`, `revision` and `archived`. Use the same ID and payload to recover a lost response. The original acknowledgement is retained for the same actor and command even after later saves. Changed payloads under the same ID and commands based on a stale studio revision return 409. An identical save acknowledges the current revision. Body fields outside the command schema return 400.

| Method and path | Action | Additional fields |
| --- | --- | --- |
| `PATCH /studios/:studioId` | `UPDATE_PROFILE` | A nonempty subset of `name`, `country`, `city`, `directorName`, `directorPhone` and `invoiceDetails` |
| `PATCH /studios/:studioId/approval` | `SET_APPROVAL` | `status` and a semantic `reason` for rejection |
| `DELETE /studios/:studioId` | `ARCHIVE` | The two command fields above |

Text fields are trimmed and reject blank values. Optional fields clear with explicit `null`. Invoice details accept a JSON object and can be cleared to SQL NULL.

An owner needs active membership and global `studio.manage` or the permission in the approved, nonterminal registration admitted by the legacy event agreement. Active verified owners can correct a pending or rejected organization when its pending or approved application is open, including after their event role was removed. Shared profile edits by an owner must satisfy the window and deadline of every active affected event. Global administrators can correct profile values outside those windows. A name change respects every enabled BASIC and FINAL checkpoint and advances each affected editable checkpoint. Performance and roster correction grants retain their original scope. Scheduled and live freezes apply to name changes, approval removal and archive for every actor.

A change to name, country or city returns organization approval to PENDING and clears its reason. Changes to director or invoice details preserve approval. Organization decisions require a global administrator and accept PENDING, APPROVED or REJECTED. Rejection requires CONTACT_ORGANIZER, INCOMPLETE_DETAILS, INELIGIBLE or CAPACITY. The event decision and review allowance retain their own revision. Permission changes, audit, notice intent and the studio receipt commit with the command. Independently owned studios can share display names. [Studio display-name policy](../adr/034-studio-display-names.md).

Archival requires a global administrator or an active owner with management authority. The command records the actor and retains memberships, registrations, dancers, performances and invitations. Role reconciliation preserves access supported by another qualifying studio in the same event. The original actor can replay the archive receipt while eligible as an active retained member or global administrator. To cancel a pending application, use the registration DELETE endpoint.

## Representative contact and review history

`PATCH /studios/:studioId/representatives/:representativeId` updates a nonempty subset of `name` and `email` and returns the member DTO. A representative must be an active member of the selected studio and can edit their own contact. Member writes require the studio's exact registration admitted by the legacy agreement. The server checks its event's application window for a pending application or an approved application with incomplete organization approval. Other member edits require studio management permission and the event's studio-edit stage. A missing exact registration returns 404. Global administrators can update any active member of the selected active studio. The contact is separate from the login account and from both approval revisions.

`GET /studios/:studioId/review` returns studio history and organization notices to global administrators and active members, including retained members of an archived studio. Audit entries expose the action, timestamp, revision and any transition and reason. Notices expose the revision, delivery state and retry availability. Recipients are active verified accounts using their saved language. `POST /studios/:studioId/review/:notificationId/retry` lets a global administrator retry a notice for an active studio. Older organization notices remain linked to the registration on which they were recorded. [Registration history and delivery states](registrations.md#review-history-and-notification-status).
