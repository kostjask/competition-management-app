# Public HTML consumers

P4-STUDIO-PAGES/S18/F11, P4-PUBLIC-PAGES/S19/F02 and P4-DANCE-EXPRESS-HOME deliver local public
consumers of the [published CMS contract](content.md). They use the same
serializable published-read service as JSON; no HTML draft/preview endpoint or
browser authenticated client is involved. `@dance/public-site` is a separate
React server-render build with a bundled local stylesheet and no browser script.

## Isolated entry and routing

`pnpm --filter api start:public` starts the compiled public entry on loopback.
Build first with `pnpm build`. Set all four variables explicitly, without editing
the ordinary application environment during tests:

| Variable | Meaning |
| --- | --- |
| PUBLIC_SURFACE | `studio` or `festival` |
| PUBLIC_STUDIO_ORIGIN | Exact studio origin; HTTPS, or HTTP loopback for local validation |
| PUBLIC_FESTIVAL_ORIGIN | Distinct exact festival origin under the same validation |
| PUBLIC_PORT | Explicit listener port, 1–65535 |

For local inspection, use studio origin `http://127.0.0.1:4188` and festival
origin `http://127.0.0.1:4189`, starting one process per surface with its port.
These processes share the existing configured development database/storage;
starting a listener does not initialize, seed or publish CMS content. The normal
API process continues to own content cleanup and administration. Tests use random
disposable databases.

The request Host must exactly match that surface's configured origin host/port.
Mismatches return 421; forwarded host/protocol headers are not trusted. Generated
links use configured origins only. Public entries expose GET/HEAD public content
and rasters, HTML, CSS, robots, sitemap and the database health probe. They mount no private APIs, uploads,
SPA fallback, session endpoints or credentialed CORS. Unsafe requests do not write.
See [health and operational logs](../STAGING.md#health-and-operational-logs).

| Surface | HTML paths |
| --- | --- |
| Both | `/` redirects to `/et`; `/et`, `/en`, `/ru` |
| Studio | `/:locale/about`, `/teachers`, `/classes`, `/timetable`, `/join`, `/contact`, `/media` |
| Festival | `/:locale/festivals/:festivalSlug`; `/:locale/festivals/:festivalSlug/:editionSlug` |
| Edition | Edition path plus `/rules`, `/judges`, `/registration`, `/results`, `/contact` |

Unknown paths/locales, unsupported queries (including preview/revision IDs),
unpublished/archived editions and mismatched festival/edition identities return
localized 404 HTML, never a login wall. Database/read failures return localized
503 HTML with Retry-After and a same-page retry. GET/HEAD, success and failure
use no-store without ETags or conditional reuse. Error HTML is noindex/nofollow.
HTML CSP permits local CSS, images and fonts on both surfaces. It forbids
scripts, forms, frames and base overrides. Each site serves `oswald.ttf`,
its license `OFL.txt` and one decorative image under its own asset prefix.
The studio uses `/studio-assets/leap.webp`. The festival homepage uses
`/festival-assets/express.webp` when no published artwork is available.
This generated illustration still needs director approval for release.
The public raster service rechecks live rights and
publication for every GET/HEAD. No embedded social feed or remote media fetch.

The separate [workspace rehearsal](workspace-routing.md#local-rehearsal) can now
opt in to festival-only built `/app`/API cohosting and bounded legacy redirects.
Public-only entry defaults and script-free public-page behavior remain as above;
this is local integration, not production ingress or release approval.

## Content, language and metadata

The selected published Dance Express edition shows its festival schedule on the
homepage and on the edition overview when the published revision contains items.
Visitors can jump to the schedule from the edition heading without signing in.
Entries display in date and local start-time order, with an optional end time and
location. On the festival cohost, **Studio workspace** opens the protected studio
landing in the visitor’s language.

Studio pages render about, public teacher profiles, classes/teacher links,
public timetable with weekday/local times/IANA zone/validity, joining, contact,
approved photos and social links. Direct fragments use document-local identities.
The homepage leads to classes when published and uses the first eligible
published photo when available. Otherwise the opening uses bundled decorative
dance artwork, separate from the CMS gallery. Timetable previews use the first three
published rows in weekday and start-time order. Each scheduled class links to
its first published timeslot. The timetable groups slots by weekday, links
back to the matching classes and leads to joining information. The studio
footer links to About, Photos, Contact and the festival site. Studio pages
follow the device color preference through CSS. Empty pages name the missing
published information.

The Dance Express homepage presents the [director's selected published edition](content.md#dance-express-homepage-edition)
at each locale root. The overview leads with dates, venue and the registration
decision. Its edition links use the stable festival and edition paths. With no
effective selection the locale roots return a general Dance Express homepage
with published portal introduction, artwork and contact when available. A
locale-specific message is available before portal content is published. The
explicit festival pages still serve their published edition indexes grouped
into upcoming/current, past and undated editions.
One edition menu links to its rules, judges, registration, results archive and
contact. Linked dates use current Event facts and its time zone. Unlinked edition calendar dates are
compared with the current Europe/Tallinn calendar date; an edition remains
current through its end date. Absent dates stay undated. Rules/judges, canonical
location/deadline, reviewed historical result links with edition/date/language,
and contact are readable outside artwork. The published cobalt, forest or brick
accent has Day and Night variants. Festival pages follow the device preference
through CSS.

Registration uses only the published projection's currently available reviewed
external action or truthful contact fallback. Published organizer contacts
remain visible when an external action is active. Changed canonical policy
suppresses rules and the external handoff until reviewed again. A missing
online link or missing organizer contacts has its own message. Internal
applications and calculated results retain their separate release gates.
Content never grants an account or permission.

All three locale projections for one page are read in one transaction. Explicit
language links preserve the section and festival/edition. Authored blocks carry
actual lang and visible fallback labels; names/addresses/time zones are not
automatically translated. Fully source-language fallback pages canonicalize to
that source route. Mixed pages keep the requested canonical, with actual-language
search/social text. Hreflang contains only variants whose included nonidentity
prose, metadata, image alternatives and links are actually authored in that
language. Studio home metadata counts the displayed lead photo; the gallery
accounts for each rendered photo. `/sitemap.xml` includes the locale homepages and
eligible published variants. Private previews, withdrawn editions and fallback
duplicates are excluded. `/robots.txt`
advertises that surface's configured sitemap. There is no cached HTML fallback.

## Local delivery versus release

These are runnable local consumers, not production ingress configuration.
Existing workspace routes, Vite base, safe returns, identity/mail links, cookies,
CORS defaults, DNS and deployment manifests are unchanged. The coordinated
ADR-026 `/app` transition (including legacy secret-link handling and every
identity/return test) is required before festival HTML shares the workspace host.
Do not proxy this isolated entry over existing workspace routes.

Each site's release requires approved content,
media rights and attribution for selected material, domain/TLS ownership, ingress and `/app`
integration, actual registration handoff, hosted CI/observability, storage and
backup/restore/rollback rehearsals, and human visual/fluent/assistive review.
No deployment, migration of the application database, Wix cancellation or human
approval is implied. [Validation](../PUBLIC_SITES_VALIDATION.md) owns evidence.
