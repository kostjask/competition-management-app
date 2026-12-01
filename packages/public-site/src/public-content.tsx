import type { CmsLocale, CmsPublic } from "@dance/schemas";
import { languageNames, publicCopy } from "./copy";

export type Resolved = CmsPublic["fields"][number]["value"];

export function field(content: CmsPublic, path: string) {
  return content.fields.find(row => row.path === path)?.value;
}

export function Fallback({ value, locale }: { value: Resolved | undefined; locale: CmsLocale }) {
  if (!value?.fallback) return null;
  return <small className="fallback">
    {publicCopy[locale].fallback} <span lang={value.lang}>{languageNames[value.lang]}</span>
  </small>;
}

export function Text({ value, locale, heading = false }: { value: Resolved | undefined; locale: CmsLocale; heading?: boolean }) {
  if (!value) return null;
  return <>
    <Fallback value={value} locale={locale} />
    {heading ? <h2 lang={value.lang}>{value.text}</h2> : <p lang={value.lang} className="prose">{value.text}</p>}
  </>;
}

export function publicImage(content: CmsPublic, path: string) {
  const image = content.images.find(row => row.path === path)?.image;
  // Preview paths and arbitrary URL schemes cannot reach a public HTML sink.
  if (image && image.url === `/api/v1/public/assets/${image.id}`) return image;
}

export function Image({ content, path, eager = false, className }: { content: CmsPublic; path: string; eager?: boolean; className?: string }) {
  const image = publicImage(content, path);
  if (!image) return null;
  return <figure className={className}>
    <img src={image.url} width={image.width} height={image.height} alt={image.decorative ? "" : image.alt?.text ?? ""}
      lang={image.alt?.lang} loading={eager ? "eager" : "lazy"} />
    {image.alt?.fallback && <figcaption className="fallback">
      {publicCopy[content.requestedLocale].fallback} <span lang={image.alt.lang}>{languageNames[image.alt.lang]}</span>
    </figcaption>}
  </figure>;
}

export function hasPublicContact(content: CmsPublic) {
  return Boolean(content.contact.email || content.contact.phone || field(content, "contact.address")
    || content.links.some(row => row.path.startsWith("contact.")));
}

export function Contact({ content, locale }: { content: CmsPublic; locale: CmsLocale }) {
  const copy = publicCopy[locale];
  const { email, phone } = content.contact;
  const address = field(content, "contact.address");
  const links = content.links.filter(row => row.path.startsWith("contact."));
  if (!email && !phone && !address && !links.length) return <p>{copy.empty}</p>;

  return <>
    {(email || phone) && <address>
      {email && <p><span>{copy.email}</span><a href={`mailto:${encodeURIComponent(email)}`}>{email}</a></p>}
      {phone && <p><span>{copy.phone}</span><a href={`tel:${phone.replace(/[ ()-]/g, "")}`}>{phone}</a></p>}
    </address>}
    <Text value={address} locale={locale} />
    {links.length > 0 && <ul className="link-list">
      {links.map(row => <li key={row.path}>
        <a href={row.url} lang={row.title.lang} rel="noopener noreferrer">{row.title.text}</a>
        <Fallback value={row.title} locale={locale} />
      </li>)}
    </ul>}
  </>;
}

export function formatDate(value: string, locale: CmsLocale) {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
}

export function Profiles({ content, locale, kind }: { content: CmsPublic; locale: CmsLocale; kind: "teachers" | "judges" }) {
  if (!content.profiles.length) return <p>{publicCopy[locale].empty}</p>;
  return <div className="profiles">{content.profiles.map(profile => <article id={profile.id} key={profile.id} className="profile">
    <Image content={content} path={`${kind}.${profile.id}.portrait`} />
    <div><h2>{profile.name}</h2><Text value={field(content, `${kind}.${profile.id}.biography`)} locale={locale} /></div>
  </article>)}</div>;
}
