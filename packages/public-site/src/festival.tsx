import type { CmsLocale, CmsPublic, CmsPublicPortal } from "@dance/schemas";
import { festivalName, languageNames, publicCopy } from "./copy";
import { Contact, Fallback, Image, Profiles, Text, field, formatDate, hasPublicContact, publicImage } from "./public-content";
import { editionSections, publicPath, type PublicRoute } from "./routes";

type EditionSummary = CmsPublicPortal["editions"][number];
const periods = ["upcoming", "past", "undated"] as const;

function ExpressArt() {
  return <img className="express-art" src="/festival-assets/express.webp" alt="" width="1536" height="1024" fetchPriority="high" />;
}

export function FestivalHome({ content, route, workspaceAvailable }: { content: CmsPublic | null; route: PublicRoute; workspaceAvailable: boolean }) {
  const { locale } = route;
  const copy = publicCopy[locale];
  if (content?.kind === "FESTIVAL_EDITION" && content.identity) {
    return <FestivalEdition content={content} route={{ ...route, ...content.identity }} homepage workspaceAvailable={workspaceAvailable} />;
  }
  const intro = content ? field(content, "introduction") : undefined;
  return <>
    <header className="festival-heading festival-index-heading">
      <div className="festival-heading-copy">
        <h1>{festivalName}</h1>
        <p className="express-category">{copy.danceFestival}</p>
        {intro ? <Text value={intro} locale={locale} /> : <p>{copy.betweenEditions}</p>}
        {workspaceAvailable && <StudioWorkspaceLink locale={locale} />}
      </div>
      {content && publicImage(content, "brand.artwork")
        ? <Image content={content} path="brand.artwork" eager className="festival-index-artwork" />
        : <ExpressArt />}
    </header>
    {content && hasPublicContact(content) && <section id="contact" className="festival-contact" aria-labelledby="festival-home-contact">
      <h2 id="festival-home-contact">{copy.contact}</h2>
      <OrganizerContact content={content} locale={locale} />
    </section>}
  </>;
}

function CalendarDates({ start, end, locale }: { start: string | null; end: string | null; locale: CmsLocale }) {
  const first = start ?? end;
  if (!first) return publicCopy[locale].dateUnknown;
  return <>{!start && <>{publicCopy[locale].until}{" "}</>}<time dateTime={first}>{formatDate(first, locale)}</time>
    {end && end !== first && <>{" – "}<time dateTime={end}>{formatDate(end, locale)}</time></>}
  </>;
}

function EditionList({ editions, route }: { editions: EditionSummary[]; route: PublicRoute }) {
  const { locale } = route;
  return periods.map(period => {
    const group = editions.filter(row => row.period === period).sort((a, b) => period === "upcoming"
      ? (a.startsOn ?? a.endsOn ?? "").localeCompare(b.startsOn ?? b.endsOn ?? "")
      : (b.startsOn ?? b.endsOn ?? "").localeCompare(a.startsOn ?? a.endsOn ?? ""));
    if (!group.length) return null;
    return <section key={period} className="festival-period" aria-labelledby={`editions-${period}`}>
      <h2 id={`editions-${period}`}>{publicCopy[locale][period]}</h2>
      <ul className="edition-list">
        {group.map(row => {
          const target = { surface: "festival", locale, section: "home", festivalSlug: row.festivalSlug, editionSlug: row.editionSlug } satisfies PublicRoute;
          return <li key={`${row.festivalSlug}/${row.editionSlug}`}>
            <div>
              <a href={publicPath(target)} lang={row.title?.lang}>{row.title?.text ?? row.editionSlug}</a>
              <Fallback value={row.title ?? undefined} locale={locale} />
            </div>
            <p className="festival-row-date"><CalendarDates start={row.startsOn} end={row.endsOn} locale={locale} /></p>
          </li>;
        })}
      </ul>
    </section>;
  });
}

export function FestivalIndex({ data, route, festivalName }: { data: CmsPublicPortal; route: PublicRoute; festivalName: string | undefined }) {
  const { locale } = route;
  const copy = publicCopy[locale];
  const { content } = data;
  const title = field(content, "title");
  const festival = data.festivals.find(row => row.slug === route.festivalSlug);
  const editions = data.editions.filter(row => !route.festivalSlug || row.festivalSlug === route.festivalSlug);
  return <>
    <header className="festival-heading festival-index-heading">
      <div className="festival-heading-copy">
        {festivalName ? <h1>{festivalName}</h1> : <h1 lang={title?.lang}>{title?.text ?? copy.festival}</h1>}
        {!festivalName && <Fallback value={title} locale={locale} />}
        <Text value={festival?.summary ?? field(content, "introduction")} locale={locale} />
      </div>
      <Image content={content} path="brand.artwork" eager className="festival-index-artwork" />
    </header>
    {editions.length ? <EditionList editions={editions} route={route} /> : <p className="festival-empty">{copy.noEditions}</p>}
    <div className="festival-index-links">
      {!route.festivalSlug && data.festivals.length > 0 && <section className="festival-families" aria-labelledby="public-festivals-title">
        <h2 id="public-festivals-title">{copy.festival}</h2>
        <ul className="festival-list">
          {data.festivals.map(item => <li key={item.slug}>
            <a className="festival-text-link" href={publicPath({ ...route, festivalSlug: item.slug })}>{item.name}</a>
            <Text value={item.summary ?? undefined} locale={locale} />
          </li>)}
        </ul>
      </section>}
      <section id="contact" className="festival-contact" aria-labelledby="festival-contact-title">
        <h2 id="festival-contact-title">{copy.contact}</h2>
        <OrganizerContact content={content} locale={locale} />
      </section>
    </div>
  </>;
}

function formatInstant(value: string, locale: CmsLocale, timeZone: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short", timeZone }).format(new Date(value));
}

function EditionFacts({ content, locale }: { content: CmsPublic; locale: CmsLocale }) {
  const copy = publicCopy[locale];
  const { facts } = content;
  const location = facts ? undefined : field(content, "location");
  return <dl className="festival-facts">
    <div>
      <dt>{copy.dates}</dt>
      <dd>{facts ? <>
        <time dateTime={facts.startsAt}>{formatInstant(facts.startsAt, locale, facts.timeZone)}</time>
        {" – "}<time dateTime={facts.endsAt}>{formatInstant(facts.endsAt, locale, facts.timeZone)}</time>
        <p className="festival-fact-detail">{facts.timeZone}</p>
      </> : <CalendarDates start={content.startsOn} end={content.endsOn} locale={locale} />}</dd>
    </div>
    {(facts?.venue || location) && <div>
      <dt>{copy.address}</dt><dd>{facts?.venue ?? <Text value={location} locale={locale} />}</dd>
    </div>}
    {facts?.registrationDeadline && <div>
      <dt>{copy.deadline}</dt>
      <dd><time dateTime={facts.registrationDeadline}>{formatInstant(facts.registrationDeadline, locale, facts.timeZone)}</time></dd>
    </div>}
  </dl>;
}

function EditionNav({ route, homepage = false }: { route: PublicRoute; homepage?: boolean }) {
  const copy = publicCopy[route.locale];
  return <nav className="section-nav festival-edition-nav" aria-label={copy.navigation}>
    {(["home", ...editionSections] as const).map(section => <a key={section} href={homepage && section === "home"
      ? publicPath({ surface: "festival", locale: route.locale, section }) : publicPath(route, route.locale, section)}
      aria-current={route.section === section ? "page" : undefined}>{section === "home" ? copy.overview : copy[section]}</a>)}
  </nav>;
}

export function festivalRules(content: CmsPublic) {
  return content.policyChanged ? [] : content.fields.filter(row => /^rules\.[^.]+\.heading$/.test(row.path));
}

export function festivalResults(content: CmsPublic) {
  return content.links.flatMap(({ result, ...row }) => result && row.path.startsWith("results.") ? [{ ...row, result }] : []);
}

function activeRegistration(content: CmsPublic) {
  return !content.policyChanged && content.action.kind === "external" ? content.action.url : undefined;
}

function OrganizerContact({ content, locale }: { content: CmsPublic; locale: CmsLocale }) {
  return hasPublicContact(content) ? <Contact content={content} locale={locale} /> : <p>{publicCopy[locale].noOrganizerContacts}</p>;
}

function PolicyNotice({ content, locale }: { content: CmsPublic; locale: CmsLocale }) {
  const copy = publicCopy[locale];
  return content.policyChanged && <p className="notice festival-policy" role="note">{hasPublicContact(content) ? copy.policy : copy.policyWithoutContact}</p>;
}

function StudioWorkspaceLink({ locale }: { locale: CmsLocale }) {
  return <a className="festival-text-link" href={`/app/applications/current?lang=${locale}`}>{publicCopy[locale].studioWorkspace}</a>;
}

function EditionOpening({ content, route, homepage, workspaceAvailable }: { content: CmsPublic; route: PublicRoute; homepage: boolean; workspaceAvailable: boolean }) {
  const { locale } = route;
  const copy = publicCopy[locale];
  const title = field(content, "title");
  const hasArtwork = !!publicImage(content, "brand.artwork");
  const canRegister = !!activeRegistration(content);
  const hasRules = festivalRules(content).length > 0;
  const canContact = hasPublicContact(content);
  const fallback = hasRules ? "rules" : festivalResults(content).length ? "results" : canContact ? "contact" : undefined;
  const action = canRegister ? "registration" : content.policyChanged && canContact ? "contact" : fallback;
  const actionLabel = { registration: copy.registration, rules: copy.viewRules, results: copy.resultsArchive, contact: copy.contactOrganizer };
  return <header className={hasArtwork ? "festival-edition-opening festival-edition-opening--artwork" : "festival-edition-opening"}>
    <div className="festival-heading-copy">
      <h1 lang={title?.lang}>{title?.text ?? route.editionSlug}</h1>
      <Fallback value={title} locale={locale} />
      <EditionFacts content={content} locale={locale} />
      <PolicyNotice content={content} locale={locale} />
      {!canRegister && !content.policyChanged && <p className="festival-fact-detail">{copy.registrationUnavailable}</p>}
      {!canRegister && !canContact && <p className="festival-fact-detail">{copy.noOrganizerContacts}</p>}
      {(action || content.schedule?.length || workspaceAvailable) ? <div className="festival-actions">
        {action && <a className="primary" href={publicPath(route, locale, action)}>{actionLabel[action]}</a>}
        {!!content.schedule?.length && <a className="festival-text-link" href="#schedule">{copy.viewSchedule}</a>}
        {canRegister && hasRules && <a className="festival-text-link" href={publicPath(route, locale, "rules")}>{copy.viewRules}</a>}
        {!canRegister && canContact && action !== "contact" && <a className="festival-text-link" href={publicPath(route, locale, "contact")}>{copy.contactOrganizer}</a>}
        {workspaceAvailable && <StudioWorkspaceLink locale={locale} />}
      </div> : null}
    </div>
    <EditionNav route={route} homepage={homepage} />
    {homepage && !hasArtwork ? <ExpressArt /> : <Image content={content} path="brand.artwork" eager className="opening-artwork" />}
  </header>;
}

function Registration({ content, route }: { content: CmsPublic; route: PublicRoute }) {
  const { locale } = route;
  const copy = publicCopy[locale];
  const url = activeRegistration(content);
  return <div className="festival-registration">
    <section className="festival-handoff" aria-labelledby="festival-handoff-title">
      <h2 id="festival-handoff-title">{url ? copy.registrationAvailable : copy.registrationUnavailable}</h2>
      <PolicyNotice content={content} locale={locale} />
      {url ? <a className="primary" href={url} rel="noopener noreferrer">{copy.externalAction}</a>
        : !content.policyChanged && hasPublicContact(content) && <p>{copy.contactRegistration}</p>}
      <EditionFacts content={content} locale={locale} />
    </section>
    <section className="festival-contact" aria-labelledby="festival-contact-title">
      <h2 id="festival-contact-title">{copy.contact}</h2>
      <OrganizerContact content={content} locale={locale} />
    </section>
  </div>;
}

function FestivalDetails({ content, route }: { content: CmsPublic; route: PublicRoute }) {
  const { locale } = route;
  const copy = publicCopy[locale];
  switch (route.section) {
    case "rules": {
      if (content.policyChanged) return <>
        <PolicyNotice content={content} locale={locale} />
        {hasPublicContact(content) ? <a className="festival-text-link" href={publicPath(route, locale, "contact")}>{copy.contactOrganizer}</a>
          : <p className="festival-empty">{copy.noOrganizerContacts}</p>}
      </>;
      const headings = festivalRules(content);
      if (!headings.length) return <p className="festival-empty">{copy.noRules}</p>;
      return headings.map(row => {
        const prefix = row.path.slice(0, -"heading".length);
        return <section className="festival-rule" key={row.path}>
          <Text value={row.value} locale={locale} heading />
          {content.fields.filter(paragraph => paragraph.path.startsWith(prefix) && paragraph.path !== row.path)
            .map(paragraph => <Text key={paragraph.path} value={paragraph.value} locale={locale} />)}
        </section>;
      });
    }
    case "judges": return <Profiles content={content} locale={locale} kind="judges" />;
    case "registration": return <Registration content={content} route={route} />;
    case "results": {
      const results = festivalResults(content);
      if (!results.length) return <p className="festival-empty">{copy.noResults}</p>;
      return <ul className="results festival-results">
        {results.map(({ result, ...row }) => <li key={row.path}>
          <a className="festival-text-link" href={row.url} lang={row.title.lang} rel="noopener noreferrer">{row.title.text}</a>
          <Fallback value={row.title} locale={locale} />
          <dl className="festival-result-details">
            <div><dt>{copy.resultEdition}</dt><dd>{result.editionLabel}</dd></div>
            <div><dt>{copy.resultDate}</dt><dd><time dateTime={result.date}>{formatDate(result.date, locale)}</time></dd></div>
            <div><dt>{copy.resultLanguage}</dt><dd lang={result.locale}>{languageNames[result.locale]}</dd></div>
          </dl>
        </li>)}
      </ul>;
    }
    case "contact": return <div className="festival-contact"><OrganizerContact content={content} locale={locale} /></div>;
    default: return <p className="festival-empty">{copy.empty}</p>;
  }
}

function FestivalSchedule({ content, locale }: { content: CmsPublic; locale: CmsLocale }) {
  if (!content.schedule?.length) return null;
  const copy = publicCopy[locale];
  return <section id="schedule" className="festival-period" tabIndex={-1} aria-labelledby="festival-schedule-title">
    <h2 id="festival-schedule-title">{copy.festivalSchedule}</h2>
    <p className="festival-fact-detail">{content.facts?.timeZone ?? copy.localTime}</p>
    <ul className="edition-list">
      {content.schedule.map(row => <li key={row.id}>
        <div>
          <strong lang={row.title.lang}>{row.title.text}</strong>
          <Fallback value={row.title} locale={locale} />
          {row.location && <Text value={row.location} locale={locale} />}
        </div>
        <p className="festival-row-date">
          <time dateTime={row.date}>{formatDate(row.date, locale)}</time>{" · "}
          <time dateTime={`${row.date}T${row.start}`}>{row.start}</time>
          {row.end && <>{" – "}<time dateTime={`${row.date}T${row.end}`}>{row.end}</time></>}
        </p>
      </li>)}
    </ul>
  </section>;
}

export function FestivalEdition({ content, route, homepage = false, workspaceAvailable = false }: {
  content: CmsPublic; route: PublicRoute; homepage?: boolean; workspaceAvailable?: boolean;
}) {
  const { locale } = route;
  const copy = publicCopy[locale];
  const title = field(content, "title");
  const overview = route.section === "home";
  return <>
    {overview ? <EditionOpening content={content} route={route} homepage={homepage} workspaceAvailable={workspaceAvailable} /> : <header className="festival-heading festival-detail-heading">
      <div className="festival-heading-copy">
        <h1>{route.section === "results" ? copy.resultsArchive : copy[route.section]}</h1>
        <p className="festival-fact-detail" lang={title?.lang}>{title?.text}</p>
        <Fallback value={title} locale={locale} />
      </div>
    </header>}
    {!overview && <EditionNav route={route} />}
    {overview ? <>
      <div className="festival-edition-intro"><Text value={field(content, "introduction")} locale={locale} /></div>
      <FestivalSchedule content={content} locale={locale} />
    </>
      : <FestivalDetails content={content} route={route} />}
  </>;
}
