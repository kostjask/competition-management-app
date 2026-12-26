# Studio and festival websites and shared CMS

[Current checkpoint](../../DEVELOPMENT_PLAN.md) · [Product scope](../PRODUCT_SCOPE.md)
· [Architecture direction](../adr/026-studio-and-festival-platform.md)

## Goal and current evidence

Create Neposedõ's first studio website and a dedicated Dance Express homepage. Studio content comes from
the director. Instagram and Facebook remain social channels. The director owns
routine studio publishing. A second studio editor is optional if a need arises.
See the canonical scope for audiences, exclusions and addresses.

The 2026-11-14 screenshots/user confirmation establish festival landing, ET/EN/RU
rules, registration information/link, judges by edition, historical result links
and contact/social links.
P4-PUBLIC-EDITOR now implements structured CMS/publication/public JSON and raster
APIs, retaining protected event/judge/image routes. P4-STUDIO-PAGES and
P4-PUBLIC-PAGES add local HTML consumers. The coordinated `/app` integration and
opt-in loopback festival cohost are rehearsed locally; public release/cutover
gates remain open. [Contract](../api/public-pages.md) and [workspace evidence](../ENTRY_WORKSPACE_VALIDATION.md).
P4-PUBLIC-MODEL now has a [concrete design](../adr/026-studio-and-festival-platform.md#concrete-model-and-publication-design)
and a [live source inventory](../PUBLIC_CONTENT_INVENTORY.md). Verify rights and attribution for material chosen for publication and confirm host ownership before launch.

## Order and boundaries

Use the [checkpoint queue](../../DEVELOPMENT_PLAN.md#implementation-order) for
priority. The shared editor and both public consumers are available locally.
Studio release needs approved basic content and its own public release checks.
Dance Express release adds the new homepage and a verified registration handoff.
Optional studio Updates and a browsable Past editions page stay outside initial
release acceptance. Public releases can proceed independently of the first live run.

Stable studio branding, configurable festival editions and consistent working
forms have different purposes. Use Hallmark and the
[redesign direction](../DESIGN_SYSTEM.md#required-full-redesign); reuse backend,
contracts and controlled identity. Do not introduce a separate CRM, broad page
builder, microservices or organizer tenancy. Preserve all existing task IDs.

## Tasks

CMS recovery now requires a fresh receipt check after each uncertain write,
including retries. See [P9-EDITOR](operations.md#simplification).

- [x] P4-PUBLIC-MODEL (2026-11-16): [ADR-026](../adr/026-studio-and-festival-platform.md#concrete-model-and-publication-design)
  defines structured site/edition revisions, optional unique operational-event
  linkage, global-admin authority, atomic publication/audit/receipts, live policy
  projection, public DTO/raster boundaries, document links, cleanup, no-store,
  ET/EN/RU locale metadata and host/router/auth-mail transition. The
  [inventory](../PUBLIC_CONTENT_INVENTORY.md) records actual Wix routes, result
  links and image identifiers, including conflicting year links and placeholder
  contact target. S20/F12 specify the owning editor/recovery contract.
  This prerequisite was design-only; the editor task below supplies implementation.
  Verify rights and attribution for selected materials and confirm the host
  and provider before release. No speculative content was approved.
- [x] P4-PUBLIC-EDITOR (2026-11-16, revalidated 2026-11-17, local): delivered one controlled CMS workspace
  with Studio website and Festivals sections; retain Competition operations and
  authorized task-specific navigation as delivered. Edit ET/EN/RU text, teacher
  profiles/classes/public timetable/joining/contact, selected media, festival
  branding/rules/judge presentation and historical documents/links. Support
  accessible branding constraints, draft/preview/explicit publish/unpublish,
  field errors, revision conflicts, acknowledged safe retries/session recovery and
  durable audit. New-edition copy creates a draft with dates/rules reviewed and
  no participants/approvals/scores/results. Public teacher/judge profiles grant no
  accounts or permissions. Prove denied ordinary-user/staff writes and no draft
  leakage through preview, cache, media URLs or direct API access.
  [Exact contract](../api/content.md) and [validation](../CONTENT_EDITOR_VALIDATION.md)
  record migration 41, immutable revisions/receipts/audit, strict public projections,
  raster rights/cleanup, canonical policy, conflicts/retries and S20/F12 ET/EN/RU
  browser/Hallmark evidence. Selective copy includes text/color; images are explicitly
  excluded and re-uploaded. Current browser paths are `/app/content/...`; the local
  base/legacy-link transition and public HTML consumers are implemented. No public launch, production migration or human approval.
  The authorized PR #6 continuation binds publishing to reviewed canonical facts,
  clears confirmation/preview state across documents, focuses private previews and
  reduces phone ledger density. Publication-audit rollback, policy changes and
  festival-copy UI are covered by the fresh validation evidence.
  CI follow-up (2026-11-21, PR #12): private previews retain document/revision
  identity and invalidate outstanding requests at the document commit. S20's
  synchronized late-success/error cases verify that switching documents cannot
  carry preview/publication readiness or errors into the destination; its own
  preview remains usable. Local validation passes: 20 delayed-response stress
  cases, all 441 browser cases, workspace tests/typecheck/lint/build and Prisma
  checks. Hosted checks await publication; the standard documentation check's
  ignored scratch-link failure remains separately recorded in the checkpoint.
  The public/human release gates remain open.
- [x] P4-STUDIO-PAGES (2026-11-17, local consumer): after model/editor, create public home/about, teachers,
  classes/groups/styles/ages, timetable, joining information, location/contact,
  selected media and social links. Content comes from the director; no student
  records, bookings, enquiry pipeline, billing or news/feed integration is needed.
  Link the festival portal clearly; use stable studio branding and readable text
  beyond artwork. Cover ET/EN/RU, actual-language fallback, indexable metadata,
  phone/tablet/desktop, keyboard/assistive use, loading/error/missing/unpublished
  states and public-media permission/rights review. Verify domain ownership/TLS,
  deployment/backup/rollback and human approval before WEB-STUDIO release.
  Delivered as a separate React/Node render build and opt-in loopback entry with
  published-only content, actual timetable/class links, ET/EN/RU/readable HTML,
  fallback/canonical/hreflang/live sitemap and no-script responsive navigation.
  The local P9 redesign leads with class discovery, links each scheduled class
  to its timetable slot and gives joining contact details their own section.
  The 2026-12-11 studio redesign pairs the class action with a published photo
  or generated stage artwork and moves the timetable below it. Review the
  new wordmark, artwork and actual class content with the director before launch.
  [Evidence and limitations](../PUBLIC_SITES_VALIDATION.md) separate local delivery
  from production integration, approved material and human/hosted acceptance.
- [x] P4-PUBLIC-PAGES (2026-11-17, local consumer): after model/editor, deliver festival landing/upcoming/past
  editions, annual branding/dates/location, ET/EN/RU rules, judge presentation,
  result document/link archives, contact/social links and registration handoff.
  Public content requires no account; expose only explicit published DTOs/assets.
  Existing application/staff routes stay protected. Until M2 is released, use the
  director-approved current registration/contact method with truthful availability;
  after release, preserve edition and language through sign-in/application return.
  Test unpublished/withdrawn/private/cross-event cases, draft preview exclusion,
  cache invalidation, mobile/keyboard/assistive use and localized metadata/social
  previews. Historical documents/links need no reconstructed score records; new
  calculated results retain P7-PUBLISH gates.
  Delivered published portal/festival/edition indexes, canonical dates/venue,
  rules/judges, attributed historical links and truthful external/contact handoff.
  The local P9 redesign puts edition lists first and shows the server's current
  registration decision beside the edition facts. The public portal uses the
  published accent and follows the device appearance through CSS.
  Current policy/rights/withdrawal checks are shared with JSON. Contact remains
  visible during an available external action. No new internal registration or
  calculated results claim. The existing S20 CMS is the owning organizer UI.
  [Public contract](../api/public-pages.md) records isolated routes and the
  local `/app` integration and external ingress gates below; no production routes were changed.

### Dance Express public homepage

- [x] P4-DANCE-EXPRESS-HOME was completed locally on 2026-12-11. The festival CMS
  lets the director select a published Dance Express edition independently of
  the workspace default. The ET/EN/RU homepages show its public facts, rules
  link and approved registration handoff. Clearing or withdrawing the selection
  restores the general Dance Express homepage with published contact when
  available. Edition URLs and published historical result links remain valid.
  PostgreSQL and Chromium checks use synthetic editions, verified state changes,
  localization and registration handoff. A dedicated Past editions page and
  newly calculated public results remain deferred.
  [Homepage contract](../api/public-pages.md#content-language-and-metadata).

- [x] S19 Dance Express homepage redesign (2026-12-12, local). The festival
  poster covers the interval between editions and the selected edition.
  Published artwork takes priority. Check the generated fallback, localized
  navigation and registration with the director before hosted acceptance.
- [x] Public festival schedule and studio handoff are implemented locally.
  The director edits and publishes the festival schedule in the edition CMS.
  Visitors see the schedule on the selected edition’s homepage and overview when
  published. The festival cohost links to the protected studio landing.
  The next release step is to review and publish the intended edition’s actual
  schedule and verify the studio handoff on the intended host.

### Wix transition

**P9-WIX-TRANSITION retired by the user on 2026-12-11.** Wix inventory,
migration, redirects and cancellation are outside scope. This decision keeps
the existing workspace links and published editions intact.

The 2026-11-18 local integration coordinated the ADR-026 `/app` base, client,
identity links, mail and loopback festival cohost. Checks covered queued links,
secret stripping, locale and session boundaries and built same-origin assets.
[Integration evidence](../ENTRY_WORKSPACE_VALIDATION.md).

## Exit criteria and next action

PR #6 and its CMS continuation PR #7 are merged into main; public consumer work
is retained at ee0bf72. The workspace/entry slice started from that clean intended
target with no unmerged remote branch or open PR overlap. Shared CMS contracts,
migration 41 and S20 are retained. Migration 42 belongs to the entry slice; the
public renderer/base transition adds no migration. Deployment/release gates remain open.

WEB-STUDIO and WEB-FESTIVAL are distinct outcomes in the checkpoint. Both need
usable director content editing, explicit safe publishing and released-scope
privacy/locale/accessibility/hosting evidence. The locally delivered Dance Express
homepage still needs approved material, a verified registration handoff and
hosted acceptance.

The [local WEB-STUDIO recovery rehearsal](../STAGING.md#local-rehearsal-on-2026-12-03)
restored published content, private drafts and upload bytes. Hosted restore,
domain and director approval remain open for the studio release. WEB-FESTIVAL
still needs host ownership, TLS, a deployment and recovery rehearsal and
human ET/EN/RU and accessibility review. Verify rights, attribution and links
for any material selected for publication. The local `/app` cohost and legacy
workspace links remain supported. The checkpoint tracks the
next release action. Publishing disputed archives or placeholder contact details
requires owner verification. Deployment and Wix cancellation require authorization.
