# ADR-015: Authorized raster images and private retrieval

Status: accepted, 2026-11-01. Scope: P2-BOUNDARIES-UPLOADS; follows ADR-012 and
the existing privacy and resource access policies. Provider/media UI expansion
remains P8-MEDIA and the owning workflow tasks.

Image writes use stored relationships and the same resource rules as ordinary
edits: event image by global admin; account photo by its active owner or global
admin. The [image contract](../api/images.md) records the current studio logo
and dancer photo rules under P3-STUDIO-IDENTITY. Studio logo authority follows the
studio management permission and all active registration stages. Dancer photo
access verifies the exact requested event registration, as well as approved
roster access and the dancer-edit stage or review exception for member writes.
Global admins bypass permission and stage gates. Active targets, parents and
applicable registration relationships remain required.

Images are private operational data until a separate publication contract exists.
Remove unrestricted static serving. Existing /uploads resource URLs require a
current eligible authenticated identity, a currently referenced canonical storage key and
read access: event images follow authenticated event reads, user photos owner/admin,
studio logos active member/admin, dancer photos the existing approved roster-read
boundary. Archived parents and inactive accounts are unavailable. UI journeys must
fetch protected image blobs through the API client; tokens must never enter URLs.
No image UI currently exists. Public publication and signed-provider URLs are later
policy decisions, not implied by possession of an image URL.

Accept JPEG/PNG/WebP only when filename extension, declared MIME and decoded raster
format agree. Use sharp for real decoding and canonical WebP re-encoding; hand-built
magic-byte checks do not establish valid pixel content. Reject malformed/truncated
images, unsupported/animated inputs and inputs above 16 megapixels. Keep the
existing 10 MiB multipart bound; strip metadata, orient pixels, bound output to
2048px on either edge, and use random UUID filenames with a server-selected .webp
extension. No original bytes, client filenames, metadata or image contents enter
storage paths or audits. Safe retrieval fixes Content-Type, nosniff, restrictive CSP
and private no-store caching, with no static fallback. Noncanonical legacy files
are inaccessible; do not delete or transform existing files automatically.

Authorize before decoding/storage, then recheck current identity, roles, membership,
parent/stage and original storage reference in a serializable update transaction.
The database reference and privacy-safe IMAGE_REPLACED audit commit atomically.
Competing replacements conflict. Failed authorization, database or audit
mutations retain the old reference. The worker can remove superseded files after
commit, while retrieval continues to check the live reference. The staging and
cleanup decisions below cover interruptions between the filesystem and database.

Add a forward migration extending audit action/target allowlists only; retain all
existing records and immutable audit protections. Rollback requires removing newly
introduced audit rows or retaining expanded allowlists; prefer forward repair.
No reset, legacy backfill or inferred ownership is required.

## Durable cleanup for superseded operational images

The API records a cleanup job for a canonical superseded key in the same
transaction that updates the owner reference and writes the image audit. The
worker checks current references across events, accounts, studios and dancers,
including archived rows, before deleting bytes. Each upload allocates a fresh
key. Clients submit raster bytes and resource IDs, and have no command to attach
an existing key. This permits idempotent unlink after an authoritative reference
check. A short claim delays other workers, and a failed unlink leaves the job due
for another attempt. The API response acknowledges the committed replacement.

## Recoverable upload staging

Each new upload prepares an empty private staging directory and records its key
with a one-hour deadline in the cleanup queue before writing image bytes. The
local provider writes only inside the prepared directory and links the finished
file to its canonical path without replacing an existing file. Both paths live
under the same configured volume. A crash before the queue insert can leave an
empty directory. A crash after the insert leaves a recoverable job.

The reference update and audit consume the exact unexpired staging reservation
in one database transaction. Cleanup claims the same row, removes the staged
source and directory, then checks whether the canonical file is still used.
Removing the staging path first prevents a delayed writer from creating a final
file after cleanup. Late attachment fails when its reservation has changed.
Failure accelerates cleanup only if the original reservation still exists, so
an uncertain commit does not trigger a direct unlink of the current image.
Legacy file discovery and removal retain their own retention-policy gate.
