import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";
import { CmsPublicSchema, CmsPublicPortalSchema, type CmsPublic, type CmsPublicPortal, type CmsLocale } from "@dance/schemas";
import { publicCopy, languageNames, publicName } from "./copy";
import { Fallback, Image, Text, field, hasPublicContact, publicImage, type Resolved } from "./public-content";
import { StudioContent, StudioTimetablePreview, studioOpeningPhoto, studioPreviewSlots } from "./studio";
import { FestivalEdition, FestivalIndex, festivalResults } from "./festival";
import { publicPath, type PublicRoute, type PublicOrigins, type PublicSection } from "./routes";
export * from "./routes";
export { publicCopy } from "./copy";
export type PublicData = CmsPublic | CmsPublicPortal;
export const publicLocales: CmsLocale[] = ["et", "en", "ru"];
const contentOf = (data: PublicData) => "content" in data ? data.content : data;
const includesIntroduction = (route: PublicRoute) => route.section === "home" || route.section === "about";

function includedPath(path: string, route: PublicRoute, content: CmsPublic) {
  if (path === "title" || path === "metadata") return true;
  if (path === "introduction") return includesIntroduction(route);
  if (route.section === "home") {
    return route.surface === "festival"
      ? path === "brand.artwork" || (route.editionSlug ? path === "location" && !content.facts : path.startsWith("contact."))
      : path === "about" || path === "joining";
  }
  const prefix = route.section === "join" ? "joining" : route.section;
  if (route.section === "rules" && content.policyChanged) return false;
  return path === prefix || path.startsWith(`${prefix}.`)
    || (["registration", "join"].includes(route.section) && path.startsWith("contact."))
    || (route.section === "registration" && path === "location" && !content.facts);
}
function prose(data: PublicData, route: PublicRoute): Resolved[] {
  const content = contentOf(data);
  const indexSummary = "editions" in data ? data.festivals.find(row => row.slug === route.festivalSlug)?.summary : undefined;
  const values = content.fields.filter(row => includedPath(row.path, route, content) && (!indexSummary || row.path !== "introduction")).map(row => row.value);
  const links = route.section === "results" ? festivalResults(content) : content.links;
  for (const row of links) if (includedPath(row.path, route, content)) values.push(row.title);
  const isStudioHome = route.surface === "studio" && route.section === "home";
  const leadAlt = isStudioHome ? studioOpeningPhoto(content)?.image.alt : undefined;
  if (leadAlt) values.push(leadAlt);
  for (const row of content.images) {
    if (includedPath(row.path, route, content) && row.image.alt && publicImage(content, row.path)) values.push(row.image.alt);
  }
  if ("editions" in data && route.section === "home") {
    for (const edition of data.editions) if ((!route.festivalSlug || edition.festivalSlug === route.festivalSlug) && edition.title) values.push(edition.title);
    for (const festival of data.festivals) if ((!route.festivalSlug || festival.slug === route.festivalSlug) && festival.summary) values.push(festival.summary);
  }
  // Timetable labels come from class titles, not raw identifiers.
  if (route.section === "timetable" || isStudioHome) {
    const displayed = route.section === "timetable" ? content.timetable : studioPreviewSlots(content);
    const classTitles = new Set(displayed.map(row => `classes.${row.classId}.title`));
    for (const row of content.fields) if (classTitles.has(row.path)) values.push(row.value);
  }
  return values;
}
export function publicMetadata(data: PublicData, route: PublicRoute, variants: Partial<Record<CmsLocale, PublicData>>, origins: PublicOrigins) {
  const content = contentOf(data); const values = prose(data, route);
  const actual = values.length && values.every(row => row.lang === content.primaryLocale) ? content.primaryLocale : route.locale;
  const canonical = origins[route.surface] + publicPath(route, actual);
  const alternates = publicLocales.filter(locale => {
    const variant = variants[locale]; if (!variant) return false;
    const texts = prose(variant, { ...route, locale });
    return texts.length > 0 && texts.every(row => row.lang === locale && !row.fallback);
  }).map(locale => ({ locale, url: origins[route.surface] + publicPath(route, locale) }));
  return { canonical, actual, alternates, title: field(content, "title"), description: field(content, "metadata") };
}
function Shell({ route, origins, children }: { route: PublicRoute; origins: PublicOrigins; children: ReactNode }) {
  const { locale } = route;
  const copy = publicCopy[locale];
  const studio = route.surface === "studio";
  const sectionLink = (section: PublicSection) => <a key={section} href={publicPath(route, locale, section)}
    aria-current={route.section === section ? "page" : undefined}>{studio && section === "join" ? copy.joinNav : copy[section]}</a>;
  return <>
    <a className="skip" href="#main">{copy.skip}</a>
    <header className="container masthead">
      <a className="wordmark" href={`/${locale}`} aria-current={studio && route.section === "home" ? "page" : undefined}>{publicName}</a>
      {!studio && <a href={origins.studio + `/${locale}`}>{copy.studioSite}</a>}
      <nav aria-label={copy.language} className="languages">
        {publicLocales.map(language => <a key={language} href={publicPath(route, language)} lang={language} hrefLang={language}
          aria-current={locale === language ? "page" : undefined}>{languageNames[language]}</a>)}
      </nav>
    </header>
    {studio && <nav className="container section-nav" aria-label={copy.navigation}>
      {(["classes", "timetable", "teachers", "join"] as const).map(sectionLink)}
    </nav>}
    {children}
    <footer className="container">
      <p className="footer-name">{publicName}</p>
      {studio ? <nav className="studio-footer-links" aria-label={copy.moreStudio}>
        {sectionLink("about")}
        {sectionLink("media")}
        {sectionLink("contact")}
        <a href={origins.festival + `/${locale}`}>{copy.festivalsSite}</a>
      </nav> : <>
        <a href={`/${locale}`}>{copy.back}</a>
        {route.festivalSlug && <a href={`/${locale}/festivals/${route.festivalSlug}`}>{copy.index}</a>}
      </>}
    </footer>
  </>;
}
export function renderPublicPage(input: { route: PublicRoute; data: PublicData; variants: Partial<Record<CmsLocale, PublicData>>; origins: PublicOrigins }) {
  const { route, origins } = input;
  // Parse the public allowlist again at the rendering boundary. The caller uses
  // the published-read service; private-preview image paths are also refused.
  const data = "content" in input.data ? CmsPublicPortalSchema.parse(input.data) : CmsPublicSchema.parse(input.data);
  const content = contentOf(data); const copy = publicCopy[route.locale]; const metadata = publicMetadata(data,route,input.variants,origins);
  const title = metadata.title; const subtitle = route.section === "home" ? undefined : copy[route.section];
  const festivalName = "editions" in data && route.festivalSlug ? data.festivals.find(row=>row.slug===route.festivalSlug)?.name : undefined;
  const titleCopy = publicCopy[title?.lang ?? route.locale];
  const titleSection = route.section === "results" ? titleCopy.resultsArchive : titleCopy[route.section];
  const titleText = [subtitle ? titleSection : undefined, festivalName, title?.text].filter(Boolean).join(" | ");
  const studioHome = route.surface === "studio" && route.section === "home";
  const studioPhoto = studioHome ? studioOpeningPhoto(content) : undefined;
  const canJoin = field(content, "joining") || hasPublicContact(content);
  return "<!doctype html>" + renderToStaticMarkup(
    <html lang={route.locale} data-surface={route.surface}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title lang={title?.lang}>{titleText}</title>
        <meta name="description" content={metadata.description?.text ?? ""} lang={metadata.description?.lang} />
        <link rel="canonical" href={metadata.canonical} />
        {metadata.alternates.map(row => <link key={row.locale} rel="alternate" hrefLang={row.locale} href={row.url} />)}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={titleText} />
        <meta property="og:description" content={metadata.description?.text ?? ""} />
        <meta property="og:url" content={metadata.canonical} />
        <meta property="og:locale" content={{et:"et_EE",en:"en_GB",ru:"ru_RU"}[title?.lang ?? metadata.actual]} />
        <link rel="stylesheet" href="/site.css" />
      </head>
      <body data-brand={route.surface === "festival" ? content.brand ?? "cobalt" : "cobalt"}>
        <Shell route={route} origins={origins}>
          <main id="main" tabIndex={-1} className="container">
            {"editions" in data ? <FestivalIndex data={data} route={route} festivalName={festivalName} />
              : route.surface === "festival" ? <FestivalEdition content={content} route={route} />
                : <>
                  <div className={studioHome ? "opening studio-opening" : "page-heading"}>
                    <div className="opening-copy">
                      {subtitle ? <h1>{subtitle}</h1> : <h1 lang={title?.lang}>{title?.text}</h1>}
                      {!subtitle && <Fallback value={title} locale={route.locale} />}
                      {includesIntroduction(route) && <Text value={field(content, "introduction")} locale={route.locale} />}
                      {studioHome && (content.classes.length > 0
                        ? <a className="primary" href={publicPath(route, route.locale, "classes")}>{copy.findClass}</a>
                        : canJoin && <a className="primary" href={publicPath(route, route.locale, "join")}>{copy.join}</a>)}
                    </div>
                    {studioHome && (studioPhoto
                      ? <Image content={content} path={studioPhoto.path} eager className="studio-opening-photo" />
                      : <StudioTimetablePreview content={content} route={route} />)}
                  </div>
                  {studioPhoto && <StudioTimetablePreview content={content} route={route} />}
                  <StudioContent content={content} route={route} />
                </>}
          </main>
        </Shell>
      </body>
    </html>
  );
}
export function renderPublicError(route: PublicRoute, origins: PublicOrigins, status: 404 | 503) {
  const copy = publicCopy[route.locale]; const title = status === 404 ? copy.missing : copy.unavailable;
  return "<!doctype html>" + renderToStaticMarkup(<html lang={route.locale} data-surface={route.surface}><head><meta charSet="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>{title}</title><meta name="description" content={status === 404 ? copy.missingText : copy.unavailableText} /><meta name="robots" content="noindex, nofollow" /><link rel="stylesheet" href="/site.css" /></head><body data-brand="cobalt"><Shell route={route} origins={origins}><main id="main" tabIndex={-1} className="container error-page"><h1>{title}</h1><p>{status === 404 ? copy.missingText : copy.unavailableText}</p>{status === 503 && <a className="primary" href={publicPath(route)}>{copy.retry}</a>}<a href={`/${route.locale}`}>{copy.back}</a></main></Shell></body></html>);
}
export function renderSitemap(entries: string[]): string {
  const escape = (value: string) => value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;");
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...new Set(entries)].sort().map(url => `<url><loc>${escape(url)}</loc></url>`).join("")}</urlset>`;
}
