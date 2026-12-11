# Discovery and account

Target screen contracts, not an implementation claim. Inherit all shared
[UI requirements](../UI_UX.md), [design rules](../DESIGN_SYSTEM.md) and
[flow acceptance](../USER_FLOWS.md). Routes are in the
[route inventory](../UI_UX.md#route-inventory); API paths are relative to /api/v1.

## S01 — Home and event list

S01/S02 below describe existing application discovery. Anonymous public studio
and festival discovery have separate [S18/S19 contracts](public.md); do not expose
private event endpoints or silently move existing auth/application URLs.

The [Dance Express workspace](../api/workspace-routing.md#browser-and-link-contract)
uses the director's workspace default edition. Ordinary signed-in starts open
the role's permitted work or explain the next available step. The signed-in
navigation links to workspaces, with past applications and assignments accessible
through their respective pages. Explicit authorized task links retain their event
and return path when the default changes.

- **Purpose / roles / route:** orient visitors and authenticated users; `/`, `/events`.
- **Primary action:** browse an available event or explicitly sign in for protected event data today.
- **Data:** session, authorized event summaries, stage, dates, venue, image URL.
- **Sections / components:** H1/introduction, workspace/continue links when authorized, current/upcoming/past event cards; optional filters when supported; admin create action.
- **States:** skeleton cards; no events versus no matches; guest access explanation; retry for failed list; no fabricated public data.
- **Responsive / accessibility:** cards stack then grid; dates/stage remain readable; meaningful detail link names, no nested card buttons or image-only titles.
- **API:** GET `/events` via events client; public variant pending UX-D02.
- **Acceptance:** guest is told why access is required; non-admin empty list never asks them to create an event; all visible links resolve. Flow F02.

## S02 — Event details

- **Purpose / roles / route:** decide participation or enter authorized workspace; authenticated readers today at `/events/:id`.
- **Primary action:** apply, resume application, enter workspace or view published results according to access/stage and delivered features.
- **Data:** event DTO, authorized own application/membership, configured deadlines/contact when contracts exist.
- **Sections / components:** event name/stage/date/timezone, venue/description, requirements/deadlines, action/status panel, secondary organizer contact; real image or neutral fallback.
- **States:** detail skeleton, missing/private event, retry, application unavailable reason, pending/approved resume; no new application in DATA_REVIEW.
- **Responsive / accessibility:** details then action on mobile; desktop side panel; real headings, text alternatives and exact deadline text.
- **API:** GET `/events/:eventId`, own registration/profile clients; published DTO pending.
- **Acceptance:** action availability matches backend and applicant ownership; action explains account/application distinction. F02/F03.

## S03 — Authentication and account recovery

- **Purpose / roles / routes:** establish/recover access; routes in inventory; public applicant or invitee, including explicit signed-in link handling.
- **Primary action:** sign in, start eligible studio signup, verify, request recovery or set a new password.
- **Data:** validated safe destination/event context, credential inputs, token outcome and throttling feedback; never store password in recovery state.
- **Sections / components:** context/title, semantic form, instructions, show-password button, linked errors, progress/success, recovery/contact links; verification has a deliberate Continue action.
- **States:** submitting, check-email, missing/expired/used token, wrong account, unverified/inactive account, throttled request, delivery failure and safe resend/address-correction path after contracts exist.
- **Responsive / accessibility:** single readable form column on every device; optional secondary introduction on desktop; password manager/autocomplete/paste, keyboard submit, focus error summary.
- **API:** auth register/login/verify-email, resend/correct-email/reset and owner onboarding context are implemented under ADR-011/017. Sign out ends the browser session. **Sign out everywhere** revokes all sessions for the account under ADR-033.
- **Acceptance:** no staff self-selection, no false sent/session claim, selected task/language survives defined recovery, wrong-account links cannot grant access. F01/F06.

## S04 — Profile

- **Purpose / roles / route:** understand own identity/access; any authenticated user at `/auth/profile`.
- **Primary action:** inspect identity and event-scoped assignments. Save or clear account/email language and the event date format.
- **Data:** own profile DTO and account preferences.
- **Sections / components:** identity, localized joined date, role/event list, account recovery/help; global scope explicitly labeled rather than “No event.”
- **States:** loading, retryable unavailable, legitimate no roles with event browsing and truthful application-unavailable feedback, expired session; no inert Edit action.
- **Responsive / accessibility:** definition lists stack; long email wraps; roles are text, dates use locale formatter.
- **API:** GET `/auth/profile`. POST `/auth/preferences` saves account language. POST `/auth/preferences/date-format` saves the date format or restores automatic display.
- **Acceptance:** pending users have a next action; no promise that editing representative contact changes login email. F01/F04.

## Delivered account slice (2026-11-05)

P2-SIGNUP/INVITE/UI-AUTH implement studio-intent signup/check-email, memory-only
owner proof at /auth/onboarding, revision-aware save/reload/retained cancellation,
resend/correct-email/password request and /auth/reset-password. Invitation mail
opens /auth/accept-invitation: terminal link explanation, new setup, existing
locked-email sign-in, explicit wrong-account logout and deliberate acceptance.
Secrets are stripped from URLs and require reopening mail after reload. Generic
signup and public role selection are rejected by the API. All acknowledgements
leave delivery unconfirmed. /admin/invitations allows authorized event staff
creation, displayed-expiry resend/revoke and retained status. Pending revocation
never removes accepted access. This dated slice predates ADR-018/P4-STAFF
acceptance/offboarding/staff UI delivery; application UI remains P4/P5. See [validation](../ONBOARDING_INVITATIONS_VALIDATION.md) for local evidence
and external/manual release limits.
