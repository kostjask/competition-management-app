import type { CmsLocale, CmsPublic } from "@dance/schemas";
import { publicCopy } from "./copy";
import { Contact, Fallback, Image, Profiles, Text, field, formatDate, publicImage } from "./public-content";
import { publicPath, type PublicRoute } from "./routes";

type Slot = CmsPublic["timetable"][number];
const slotAnchor = (classId: string) => `class-${classId}`;

function sortedTimetable(content: CmsPublic) {
  return [...content.timetable].sort((a, b) => a.weekday - b.weekday || a.start.localeCompare(b.start));
}

export function studioPreviewSlots(content: CmsPublic) {
  return sortedTimetable(content).slice(0, 3);
}

function publishedMedia(content: CmsPublic) {
  return content.images.filter(row => row.path.startsWith("media.") && publicImage(content, row.path));
}

export function studioOpeningPhoto(content: CmsPublic) {
  return publishedMedia(content)[0];
}

function weekday(day: number, locale: CmsLocale) {
  // The reference date is a Sunday. The timetable stores local recurring weekdays.
  const reference = new Date(Date.UTC(2026, 0, 4 + day));
  return new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(reference);
}

function SlotTime({ slot }: { slot: Slot }) {
  return <span className="studio-slot-time"><time dateTime={slot.start}>{slot.start}</time>{"–"}<time dateTime={slot.end}>{slot.end}</time></span>;
}

function SlotClass({ slot, content, route }: { slot: Slot; content: CmsPublic; route: PublicRoute }) {
  const title = field(content, `classes.${slot.classId}.title`);
  return <>
    <a className="studio-record-link" href={`${publicPath(route, route.locale, "classes")}#${slot.classId}`} lang={title?.lang}>
      {title?.text ?? publicCopy[route.locale].classForSlot}
    </a>
    <Fallback value={title} locale={route.locale} />
  </>;
}

export function StudioTimetablePreview({ content, route }: { content: CmsPublic; route: PublicRoute }) {
  const slots = studioPreviewSlots(content);
  const { locale } = route;
  const copy = publicCopy[locale];
  if (!slots.length) return null;
  return <section className="studio-timetable-preview" aria-labelledby="studio-timetable-title">
    <div className="studio-preview-heading">
      <h2 id="studio-timetable-title">{copy.timetable}</h2>
      <a className="studio-text-link" href={publicPath(route, locale, "timetable")}>{copy.viewTimetable}</a>
    </div>
    <ul className="studio-plain-list">
      {slots.map((slot, index) => <li key={index}>
        <p className="studio-preview-time"><span>{weekday(slot.weekday, locale)}</span><SlotTime slot={slot} /></p>
        <SlotClass slot={slot} content={content} route={route} />
        <p className="studio-preview-location"><span>{slot.location}</span><span>{slot.timeZone}</span></p>
      </li>)}
    </ul>
  </section>;
}

function StudioTimetable({ content, route }: { content: CmsPublic; route: PublicRoute }) {
  const { locale } = route;
  const copy = publicCopy[locale];
  const slots = sortedTimetable(content);
  if (!slots.length) return <p className="studio-empty">{copy.noTimetable}</p>;
  const groups = new Map<number, Slot[]>();
  const firstSlotByClass = new Map<string, Slot>();
  for (const slot of slots) {
    const rows = groups.get(slot.weekday);
    if (rows) rows.push(slot);
    else groups.set(slot.weekday, [slot]);
    if (!firstSlotByClass.has(slot.classId)) firstSlotByClass.set(slot.classId, slot);
  }
  return <div className="schedule studio-schedule">
    {[...groups].map(([day, rows]) => <section key={day} className="studio-schedule-day" aria-labelledby={`timetable-day-${day}`}>
      <h2 id={`timetable-day-${day}`}>{weekday(day, locale)}</h2>
      <ul className="studio-plain-list">
        {rows.map((slot, index) => <li key={index} id={firstSlotByClass.get(slot.classId) === slot ? slotAnchor(slot.classId) : undefined}>
          <div className="studio-schedule-facts">
            <SlotTime slot={slot} />
            <div className="studio-schedule-class"><SlotClass slot={slot} content={content} route={route} /></div>
            <p className="studio-slot-location">{slot.location}</p>
          </div>
          <dl className="studio-slot-details">
            <div><dt>{copy.timezone}</dt><dd>{slot.timeZone}</dd></div>
            {(slot.validFrom || slot.validUntil) && <div>
              <dt>{copy.valid}</dt>
              <dd>
                {slot.validFrom && <>{copy.from} <time dateTime={slot.validFrom}>{formatDate(slot.validFrom, locale)}</time></>}
                {slot.validFrom && slot.validUntil && " "}
                {slot.validUntil && <>{copy.until} <time dateTime={slot.validUntil}>{formatDate(slot.validUntil, locale)}</time></>}
              </dd>
            </div>}
          </dl>
        </li>)}
      </ul>
    </section>)}
    <p className="studio-schedule-followup"><a className="studio-text-link" href={publicPath(route, locale, "join")}>{copy.join}</a></p>
  </div>;
}

function StudioClasses({ content, route }: { content: CmsPublic; route: PublicRoute }) {
  const { locale } = route;
  const copy = publicCopy[locale];
  if (!content.classes.length) return <p className="studio-empty">{copy.noClasses}</p>;
  const scheduled = new Set(content.timetable.map(slot => slot.classId));
  const teachers = new Map(content.profiles.map(profile => [profile.id, profile.name]));
  return <div className="studio-classes">
    {content.classes.map(row => {
      const path = `classes.${row.id}`;
      return <article id={row.id} key={row.id} className="studio-class">
        <div>
          <Text value={field(content, `${path}.title`)} locale={locale} heading />
          <Text value={field(content, `${path}.style`)} locale={locale} />
          <Text value={field(content, `${path}.ages`)} locale={locale} />
          {row.teacherIds.some(id => teachers.has(id)) && <dl className="studio-class-teachers">
            <dt>{copy.teachersForClass}</dt>
            <dd>{row.teacherIds.flatMap(id => {
              const name = teachers.get(id);
              return name ? [<a key={id} href={`${publicPath(route, locale, "teachers")}#${id}`}>{name}</a>] : [];
            })}</dd>
          </dl>}
          <Text value={field(content, `${path}.joining`)} locale={locale} />
        </div>
        {scheduled.has(row.id) && <a className="studio-text-link" href={`${publicPath(route, locale, "timetable")}#${slotAnchor(row.id)}`}>{copy.classTimes}</a>}
      </article>;
    })}
    <a className="studio-text-link" href={publicPath(route, locale, "join")}>{copy.join}</a>
  </div>;
}

export function StudioContent({ content, route }: { content: CmsPublic; route: PublicRoute }) {
  const { locale } = route;
  const copy = publicCopy[locale];
  const about = field(content, "about");
  const joining = field(content, "joining");
  switch (route.section) {
    case "home": return (about || joining) && <div className="studio-stories">
      {about && <section className="studio-story">
        <h2>{copy.about}</h2>
        <div><Text value={about} locale={locale} /></div>
      </section>}
      {joining && <section className="studio-story">
        <h2>{copy.join}</h2>
        <div><Text value={joining} locale={locale} />
          <a className="studio-text-link" href={publicPath(route, locale, "join")}>{copy.contactAction}</a>
        </div>
      </section>}
    </div>;
    case "about": return about ? <Text value={about} locale={locale} /> : <p className="studio-empty">{copy.empty}</p>;
    case "teachers": return <Profiles content={content} locale={locale} kind="teachers" />;
    case "classes": return <StudioClasses content={content} route={route} />;
    case "timetable": return <StudioTimetable content={content} route={route} />;
    case "join": return <div className="studio-join">
      {joining && <div><Text value={joining} locale={locale} /></div>}
      <section className="studio-contact" aria-labelledby="studio-contact-title">
        <h2 id="studio-contact-title">{copy.contact}</h2>
        <Contact content={content} locale={locale} />
      </section>
    </div>;
    case "contact": return <div className="studio-contact"><Contact content={content} locale={locale} /></div>;
    case "media": {
      const photos = publishedMedia(content);
      return photos.length ? <div className="gallery studio-gallery">{photos.map(row => <Image key={row.path} content={content} path={row.path} />)}</div>
        : <p className="studio-empty">{copy.noPhotos}</p>;
    }
    default: return <p className="studio-empty">{copy.empty}</p>;
  }
}
