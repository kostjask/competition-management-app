# Organizer setup and review

Target screen contracts, not an implementation claim. Inherit all shared
[UI requirements](../UI_UX.md), [design rules](../DESIGN_SYSTEM.md) and
[flow acceptance](../USER_FLOWS.md). Routes are in the
[route inventory](../UI_UX.md#route-inventory); API paths are relative to /api/v1.

## S05 — Admin dashboard and event setup

- **Purpose / roles / route:** prioritize event work and configure safely; admins; existing/proposed routes in inventory.
- **Primary action:** complete setup checklist or open the highest-priority blocker.
- **Data:** selected event, application counts, configuration completeness, valid lifecycle transitions, deadlines/timezone/contact as added.
- **Sections / components:** event selector/context, actionable blockers, approvals and incomplete-data summaries, setup sections for details/registration, then separately gated entry rules/staff/schedule/results.
- **States:** no event → create; partial setup; failed section save preserving input; transition blocked with linked prerequisites; conflict/reload and denied access.
- **Responsive / accessibility:** desktop sidebar/summary and content, mobile sequential sections; checklist text and focusable links; accessible date/time controls.
- **API:** event CRUD, category/age-group/format clients; lifecycle/checklist/deadline contracts and private image controls are delivered in P4-CORE; see [event API](../api/events.md).
- **Acceptance:** organizer can open valid registration without SQL; scoring setup does not block studio applications; raw stage selection cannot bypass transition validation. F05.

The Dance Express dashboard target opens the director's selected workspace
edition. Show stage-specific actions there and keep access to other editions in
private management. Changing the workspace default leaves public homepage
selection and event lifecycle intact.

P4-CORE implements S05 setup/dashboard with the [Cobalt baseline](../../DESIGN.md).
P4-REVIEW adds independently loaded organization/event pending counts and queue
links; read failures have their own retry and are never rendered as zero.

## S06 — Studio approval queue

The owning P5-APPLICATION-ESTIMATES extension displays current day/count estimates
and immutable history beside the independent approvals. A global admin may save
a reasoned correction for PENDING/APPROVED applications during review stages;
this never resets decisions or sends decision mail. The shared application
revision detects concurrent reviews/corrections. Earlier dates remain inspectable,
and comparison never silently replaces local work. [Contract](../api/registrations.md#planning-estimates).

- **Purpose / roles / route:** review the right organization/event separately; global admins; `/admin/events/:eventId/applications`.
- **Primary action:** inspect then approve/reject/request correction where supported.
- **Data:** registration summaries, authorized studio details, independent approval statuses, decision revision/audit and reason policy.
- **Sections / components:** review type and decision filter sit with the queue. The selected review type leads the studio detail. Verification and event acceptance have their own save actions. Contact, estimates and history follow the decisions.
- **States:** skeleton, no pending versus filtered empty, missing studio, denied, stale decision/conflict, notification failure after saved decision.
- **Responsive / accessibility:** phones show the queue or the detail. The detail link focuses the studio heading, and Back restores the same filters and focuses the queue. Wide screens show the queue beside the detail. An out-of-filter selection stays open and is explained.
- **API:** registrations GET/PATCH, studio approval PATCH and exact-pair `/review` GET; revision/reasons/history/notification contracts are in [registrations](../api/registrations.md) and [studios](../api/studios.md).
- **Acceptance:** organization approval alone never claims event approval. A successful decision keeps the other form's draft if its server values stay the same. The backend records both decisions and requires both approvals for representative access. Canceling a pending application retains studio and membership. F03/F05.

Delivered locally under P4-REVIEW; [evidence](../APPLICATION_REVIEW_VALIDATION.md).
Filtering retains selected detail with explicit show-all recovery. Matching retries
do not duplicate audit/mail; stale commands preserve input until explicit server
comparison. Acknowledged decisions survive failed readback and worker retry/expiry.
Human/provider/hosted release review remains open.
