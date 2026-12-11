# Image contracts

[API index](../API.md). Upload paths are relative to `/api/v1`.
Policy: [ADR-015](../adr/015-image-boundaries.md).

POST /images/events/:eventId uses multipart image; users/:userId and
dancers/:dancerId use photo. The studio endpoint uses logo. Dancer photo uploads
require `?eventId=<eventId>`. The server finds the dancer's studio and verifies
its exact registration in the requested event, including for global admins.
The legacy event agreement still applies until the relationship cutover.
All image operations require a current active, verified identity. Only one file
is accepted. Extra fields and files are rejected. Missing file, type, size and
multipart errors retain their shared ET/EN/RU reasons.

| Image | Write authority | Read authority |
| --- | --- | --- |
| Event | Active global admin | Any current eligible account, matching event reads |
| User | Owner or global admin; target must be active | Owner/global admin; target active |
| Studio | Active member with global `studio.manage` or `studio.manage` in the agreed, approved registration's event. At least one active registration must exist and each active registration's event must allow `studio.edit`. Global admin may replace an active studio's logo directly. | Active member or global admin |
| Dancer | Exact registration and, for representatives, active membership, event/global `dancer.manage`, both approvals and the `dancer.manage` stage or review exception | Exact registration and the same approved roster access for representatives at any stage |

Studio logo replacement records a studio-scoped audit. Pending, approved and
application-locked registrations in nonterminal events participate in the stage
check. Dancer photo replacement records the verified event registration's scope.

Archived dancers or studios and unavailable parents fail even for admins. Removed
roles/membership cannot keep access. Writes authorize before decoding/storage and
recheck current identity/session revision, roles, membership, parent/stage and the
original reference inside a serializable transaction. No event-scoped admin bypass
exists. A verified roleless account may replace only its own photo.

Only JPEG (.jpg/.jpeg), PNG (.png) and WebP (.webp) are accepted when extension,
declared MIME and decoded format agree. Keep the 10 MiB input limit; reject invalid,
truncated, animated and over-16-megapixel inputs. Real raster decoding re-encodes
single-frame WebP, strips metadata, applies orientation and bounds output to 2048px
per edge. Paths use server UUID filenames and .webp, never client filenames. SVG,
HTML and MIME/extension/content mismatches fail before storage.

Success remains exactly success:true, messageId:saved and the appropriate
imageUrl/photoUrl/logoUrl; private storage paths are omitted. Each upload reserves
its key before writing bytes. The reference update, `IMAGE_REPLACED` audit and
job for the previous canonical key commit with consumption of that exact
unexpired reservation. A concurrent replacement or retired reservation returns
409 at finalization. Failed requests can accelerate cleanup when their original
reservation is still present. The worker recovers expired uploads and retries
failed deletion of superseded files. Files with a current or retained reference
are preserved. Legacy orphan discovery retains its
retention-policy gate.

GET /uploads/:resource/:filename (outside /api/v1) requires an authenticated session,
canonical UUID .webp key, live database reference and the read authority above.
Dancer photo downloads also require `?eventId=<eventId>`. Stored URLs remain
the canonical file references.
There is no public static fallback. Superseded/orphan/legacy files, traversal and
archived/inactive subjects cannot be retrieved. Success uses image/webp, nosniff,
private no-store, a restrictive sandbox CSP and a fixed safe Content-Disposition.

The web helpers `downloadImage` and `downloadDancerPhoto` return a Blob for
canonical image URLs on the API's own origin. `downloadDancerPhoto` takes the
selected event ID separately. Both disable redirects and caching and keep
credentials out of URLs.
A future image UI must create/revoke its own blob URL, handle errors and preserve
accessibility; no upload/image UI is introduced here. STORAGE_PUBLIC_URL must use
the API origin for that helper; default URLs are origin-relative. See
[storage/configuration](../STORAGE.md) and [validation](../IMAGE_BOUNDARIES_VALIDATION.md).
