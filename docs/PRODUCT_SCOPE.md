# Neposedõ product scope

Agreed direction, clarified 2026-12-11. This document owns product scope and audience
boundaries; the [checkpoint](../DEVELOPMENT_PLAN.md) owns priority/release gates,
[roadmaps](../DEVELOPMENT_PLAN.md#task-map) own tasks and
[ADR-026](adr/026-studio-and-festival-platform.md) owns the architectural direction.
Targets here do not imply implemented routes, public APIs or hosted services.

## Organization and audiences

Serve one organization, Tantsuansambel Neposedõ. Its small dance studio has two
teachers, one of whom is the director. The director organizes Dance Express,
currently about once a year. The developer and director are the intended
administrators. Being a teacher or appearing on a public page grants no account
or administrative permission. Festival representatives, judges and moderators
retain only their authorized organization/event/task access.

The studio currently uses Instagram and Facebook and has no website to migrate.
Create its public website from scratch. Build Dance Express from director-approved
content. Migrating Wix pages, files and URLs is outside the agreed scope.
Onboarding other organizers or selling a hosted platform remains future scope.

## Public addresses and private workspace

| Target address | Audience and purpose | Content origin |
| --- | --- | --- |
| `neposedo.ee` | Prospective students and parents; studio introduction, teachers, classes and joining/contact information | New content supplied and reviewed by the director |
| `fest.neposedo.ee` | Participating studios and spectators; Dance Express homepage, edition information and registration | Director-approved festival and edition content |
| `fest.neposedo.ee/app` | Director, participating studios and assigned staff; Dance Express operations and shared content administration | Existing application and annual records |

These are target information architecture, not verified domain/DNS configuration
or mounted paths. Confirm ownership, hosting, URL mapping and auth-link redirects
before implementation/cutover. Preserve existing application/auth links until a
tested migration replaces them. No separate `app` subdomain is required initially.

Two public addresses separate audiences and branding; they do not require two
independent systems. Both should link clearly to each other. Visitors need no
account to read published information. Entry, staff and scoring access is private.

## Studio public website

Launch with a polished homepage, basic studio and teacher information, dance
styles or classes and age groups, and a clear way to ask about joining. Use
director-approved timetable, location, media and social links where available.
Public timetable content is for discovery. Use direct contact initially.

Keep stable studio branding. An optional Updates section can hold occasional
announcements and recaps with a date, short text and an optional photo. The site
can launch whenever the core information is ready. Social accounts can continue
carrying frequent updates. Publication of media needs reviewed rights/consent and
accessible alternatives.

## Festival portal and competition workspace

Dance Express is the recurring festival. Each annual edition keeps its own
branding, dates and venue, rules, judges and operational records. The public
homepage opens on the edition selected by the director and shows published
information and the current registration decision. When no edition is ready to
feature, show a simple Dance Express page with confirmed information and contact.

In the signed-in workspace, the director opens the selected edition's dashboard.
A studio opens its application or approved entry workspace, and judges and
moderators open their assigned work. Provide explicit states for users with no
application or assignment. The director can manage other editions and access
private history. Existing authorized direct links keep their original edition
and task scope.

The director can prepare the next edition privately and explicitly change the
public homepage edition and the workspace default independently. This allows
next year's announcement while finishing this year's competition. Calendar dates
alone leave both selections in place. [ADR-026](adr/026-studio-and-festival-platform.md#dance-express-homepage-and-workspace-defaults)
defines the selection and publication boundaries.

Published registration information must reflect the canonical event policy and
link to the correct edition/application. Until the application workflow is
released, show the director-approved existing registration/contact method rather
than advertising an unfinished service. Content publication does not open event
registration, approve studios, submit entries or publish calculated results.

Keep existing published edition links stable and verify any historical documents
selected for publication. Defer a browsable Past editions page and publication of newly
calculated scores. Historical documents need no reconstructed scores/accounts.
New calculated results retain independent Phase 7 review/publication/correction
gates. A public judge profile grants no account, assignment or scoring permission.

## Shared content administration

Provide one workspace for the developer and director with Studio website,
Dance Express content and competition operations. The director owns routine
studio-site editing and publishing. If a second person needs to help, scope their
access to studio content through controlled provisioning. Festival Moderator
assignments govern live work. Use existing backend authorization and individual
accounts.

Content management covers ET/EN/RU text, branding/media/documents, draft editing,
authorized preview and explicit publishing/unpublishing with revision/audit and
conflict/retry recovery. Reuse ADR-019's authored-language/fallback policy where
applicable; ADR-026 and the [public consumer contract](api/public-pages.md) define
implemented local locale/canonical/hreflang/sitemap behavior.
Changing drafts must not silently change published pages. Preview must remain
private and excluded from public caches/indexing. Selectively copy presentation
to a new edition draft without copying participants, approvals, scores or results.

This is a bounded CMS, not a general page builder. Use consistent working forms
and navigation; annual public branding must not compromise accessibility or make
users relearn registration/judging. Apply Hallmark to new/redesigned UI and review
ET/EN/RU, keyboard/assistive and phone/tablet/desktop behavior.

## Explicit exclusions and terminology

No CRM/contact pipeline, trial-booking workflow, student/guardian records,
enrolment, attendance, tuition billing, parent portal or studio payments are
included. Existing festival invoice details do not imply tuition administration;
later event fee requirements keep their own roadmap scope. Revisit these only
after a concrete need and explicit scope selection.

"Neposedõ studio website" describes this organization's public presence.
Existing `Studio`, `Dancer` and membership models describe festival entrants and
their authorized rosters; they are not an internal student registry. Studio-wide
entry checkpoints mean one participating studio's event submission. Organization
approval refers to the participating studio, not onboarding another organizer.

## Release outcomes

- **WEB-STUDIO:** publish the new studio site with director-approved content and
  shared editing, independently of competition completion.
- **WEB-FESTIVAL:** launch the Dance Express homepage with verified registration
  handoff, approved content and a rehearsed deployment and rollback.
- **First live Dance Express:** run applications, entries and music, scheduling,
  live moderation and judging, and private results review in the app after an
  end-to-end rehearsal and delivered-scope release checks. Public scores and a
  browsable archive follow separately. The existing M2–M5 gates still apply to
  the capabilities they cover.

Public-site releases consume only their own technical and operational dependencies;
they do not require full M3/M5. Deployment, domain changes and Wix cancellation
remain separately authorized actions. Exact order and next task live only in the
[checkpoint](../DEVELOPMENT_PLAN.md#implementation-order).
