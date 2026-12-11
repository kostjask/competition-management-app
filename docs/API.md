# API integration status

Local base: http://localhost:4000/api/v1.
VITE_API_URL defaults to same-origin /api/v1; restart Vite after changes. Frontend page routes
are separate. No unversioned business aliases exist; /health and /uploads remain
at server root. /uploads is authenticated resource-scoped image retrieval, with
no public static fallback; see [images](api/images.md).

## Composition and authentication

createApp(prisma) in apps/api/src/app.ts constructs the app without listening or
creating dependencies. routes/api.ts mounts each resource once. Startup/storage/
signals live in index.ts. Controllers use the injected Prisma client.

Auth and invitation routers attach authentication per operation. Public account
access/recovery, owner-proven onboarding and new/existing-account invitation
boundaries are defined in [auth](api/auth.md) and [invitations](api/invitations.md).
Other resource routers require auth at their mount; private images also authenticate.
**Event reads remain authenticated.** Unknown routes use global 404 errors.
Exact permissions/ownership/stages are in each resource contract.

[ADR-026](adr/026-studio-and-festival-platform.md) governs the implemented shared
CMS and published-content JSON/raster APIs. [Content](api/content.md) owns the
controlled drafts, private preview, receipts and explicit publication boundaries.
Public-only entries remain separate; an explicit loopback cohost can serve the
built workspace and protected API beside festival HTML. [Workspace routing](api/workspace-routing.md)
owns `/app`, canonical auth/mail returns and bounded legacy redirects. Event,
judge and private-image routes remain authenticated. The `/api/v1` namespace is
unchanged. Website publication is distinct from P7 calculated-result publication.

Phase 1 controller/shared DTO/client integration is complete for mounted business
resources. Security/workflow completion is separate: see [SECURITY](SECURITY.md).
URLs do not rotate existing JWTs/tokens. [ADR-002](adr/002-canonical-api-paths.md)
governs canonical paths; accepted targets do not add future endpoints.

## Resource integration

All table paths are relative to /api/v1; item suffixes append to the collection.
Use only the methods listed in the linked contract. Shared schemas own exact shapes.

| Resource | Collection / item | Contract |
| --- | --- | --- |
| Auth | /auth; see contract for account/session/recovery/onboarding/preferences operations | [Auth](api/auth.md) |
| Events | /events; /events/:eventId | [Events](api/events.md) |
| Schedule | /events/:eventId/schedule; /live, /preview and /commands | [Session queues and live operations](api/schedule.md) |
| Scoring | /events/:eventId/scoring; /judge, /preview and /commands | [Exact scoring, judge sheets and rubric setup](api/scoring.md) |
| Private results | /events/:eventId/results; /commands | [Grouped review and finalization](api/results.md) |
| Registration | /events/:eventId/studio-registrations; /:studioId | [Applications](api/registrations.md) |
| Application estimates | PATCH /events/:eventId/studio-registrations/:studioId/estimates; history in registration /review | [Planning estimates](api/registrations.md#planning-estimates) |
| Private music | Revisioned policy/preparation, multipart replacement, current-version private ranges and separate acceptance/correction | [Music](api/music.md) |
| Studios | /studios; /:studioId; approval/representatives actions | [Studios](api/studios.md) |
| Dancers | /events/:eventId/studios/:studioId/dancers; /:dancerId | [Dancers](api/dancers.md) |
| Performances | /events/:eventId/performances; /:performanceId; POST /:performanceId/restore | [Performances](api/performances.md) |
| Studio checkpoints | /events/:eventId/entry-configuration; /events/:eventId/studios/:studioId/entry-review | [Entry checkpoints](api/entry-workflow.md) |
| Entry editor context | /events/:eventId/studios/:studioId/entry-context | [Scoped options and locks](api/entry-context.md) |
| Event staff | GET /events/:eventId/staff; POST /events/:eventId/staff/:assignmentId/remove | [Staff access](api/invitations.md#accepted-staff-removal) |
| Judges | /events/:eventId/judges; /:judgeId | [Judges](api/judges.md) |
| Categories | /events/:eventId/categories; /:categoryId | [Categories](api/categories.md) |
| Formats / age groups | /events/:eventId/formats or /age-groups; /:formatId or /:ageGroupId | [Setup](api/setup.md) |
| Invitations | /invitations; /:token; /accept | [Invitations](api/invitations.md) |
| Images | /images/events/:eventId, /images/users/:userId, /images/dancers/:dancerId?eventId=:eventId, /images/studios/:studioId | [Images](api/images.md) |
| Website content | /content; /public/studio, /public/festivals, /public/assets | [Shared CMS and publication](api/content.md) |
| Users / scores | No mounted implementation | Reserved in ADR-002 |

Frontend helpers decode unknown transport output through shared response schemas,
including session metadata. DTOs omit private persistence fields; explicit
native auth/token operations remain exceptions by contract. Owner onboarding drafts
exist under auth; entry drafts and opt-in studio data checkpoints are implemented
through their resource contracts. Score sheets, live operation and private results
are implemented under the resource contracts above. Public results remain deferred.

## Resource contracts

The following anchors preserve older incoming links. New links should point
directly to the selected resource file.

<a id="studio-registration-contract"></a>

- [Studio registration contract](api/registrations.md)

<a id="authentication-contract"></a>

- [Authentication contract](api/auth.md)

<a id="event-contract"></a>

- [Event contract](api/events.md)

<a id="studio-profile-contract"></a>

- [Studio profile contract](api/studios.md)

<a id="dancer-contract"></a>

- [Dancer contract](api/dancers.md)

<a id="performance-contract"></a>

- [Performance contract](api/performances.md)

<a id="judge-contract"></a>

- [Judge contract](api/judges.md)

<a id="category-contract"></a>

- [Category contract](api/categories.md)

<a id="formats-and-age-groups"></a>

- [Formats and age groups](api/setup.md)

<a id="invitation-contracts"></a>

- [Invitation contracts](api/invitations.md)

<a id="image-contracts"></a>

- [Image contracts](api/images.md)

## Localized errors and coverage

Business errors carry error/code/statusCode/timestamp/optional details plus stable
reason, numeric params and structured issues. Success notices carry messageId;
ordinary DTOs and 204 need no invented notice. Render descriptors through the
shared presenter, not diagnostic English. [Error guide](ERROR_HANDLING.md) ·
[Localization](LOCALIZATION.md) · [ADR-007](adr/007-localized-feedback-contracts.md).

[api-coverage.json](api-coverage.json) maps mounted operations to evidence
or explicit deferred/non-applicable cases. Runtime registration/no-token checks
guard that inventory. It is not a coverage percentage, browser or security-release
claim. /health uses an infrastructure status shape; successful image retrieval
returns binary output, while its errors use the global envelope.

## Validation

Commands, CI and isolated PostgreSQL checks: [TESTING](TESTING.md).
Operation-specific evidence/gaps: [coverage inventory](api-coverage.json).
Past results: [scope evidence](SCOPE_INTEGRITY_VALIDATION.md) and
[development history](DEVELOPMENT_HISTORY.md). Historical passing checks are not fresh runs.
