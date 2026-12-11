import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Link, Outlet, useLocation, useParams } from "react-router-dom";
import { useTranslation } from "../../i18n/useTranslation";
import { OrganizerEventNameContext } from "./organizerEventContext";
import "./organizer-event.css";

const groups = [
  { label: "Events.navigationEvent", sections: [
    { path: "", label: "Events.sectionOverview" },
    { path: "setup", label: "Events.sectionSetup" },
    { path: "staff", label: "Events.sectionStaff" },
  ] },
  { label: "Events.navigationRegistration", sections: [
    { path: "applications", label: "Events.sectionApplications" },
    { path: "performances", label: "Events.sectionEntries" },
  ] },
  { label: "Events.navigationCompetition", sections: [
    { path: "schedule", label: "Events.sectionSchedule" },
    { path: "scoring", label: "Events.sectionScoring" },
    { path: "live", label: "Events.sectionLive" },
    { path: "results", label: "Events.sectionResults" },
  ] },
] as const;

function EventNavigation({ eventId, name }: { eventId: string; name: string | undefined }) {
  const { t } = useTranslation();
  const location = useLocation();
  const pathname = location.pathname.replace(/\/$/, "");
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLDivElement>(null);
  const overview = `/events/${encodeURIComponent(eventId)}`;
  const base = `/admin${overview}`;
  const pathFor = (path: string) => path ? `${base}/${path}` : overview;
  const legacySetup = pathname === `${overview}/edit`;
  const current = groups.map(group => group.sections.find(section =>
    pathFor(section.path) === pathname || (legacySetup && section.path === "setup")))
    .find(section => section !== undefined);

  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !navigation.current?.contains(event.target)) setExpanded(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [expanded]);

  const close = () => {
    const button = trigger.current;
    if (!expanded || !button?.getClientRects().length) return;
    button.focus({ preventScroll: true });
    setExpanded(false);
  };

  const followLink = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) close();
  };

  return (
    <div ref={navigation} className="organizer-event-navigation" data-expanded={expanded} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
    }} onKeyDown={event => {
      if (event.key !== "Escape" || !expanded || !trigger.current?.getClientRects().length) return;
      event.stopPropagation();
      close();
    }}>
      <button ref={trigger} type="button" className="organizer-event-toggle" aria-expanded={expanded} aria-controls={id}
        onClick={() => setExpanded(value => !value)}>
        {t("Events.manageEvent")}{current && <span>{t(current.label)}</span>}
      </button>
      <div id={id} className="organizer-event-panel">
        <div className="organizer-event-context">
          {name && <p className="organizer-event-name">{name}</p>}
          <Link className="organizer-event-list" to="/admin" onClick={followLink}>{t("DanceExpress.title")}</Link>
        </div>
        <nav aria-label={t("Events.manageEvent")}>
          {groups.map((group, index) => {
            const labelId = `${id}-${index}`;
            return <div className="organizer-event-group" key={group.label}>
              <p id={labelId}>{t(group.label)}</p>
              <ul aria-labelledby={labelId}>
                {group.sections.map(section => <li key={section.path}>
                  <Link to={{ pathname: pathFor(section.path), search: current === section ? location.search : "" }}
                    aria-current={current === section ? "page" : undefined} onClick={followLink}>
                    {t(section.label)}
                  </Link>
                </li>)}
              </ul>
            </div>;
          })}
        </nav>
      </div>
    </div>
  );
}

export function OrganizerEvent({ eventId, name, children }: { eventId: string; name?: string; children: ReactNode }) {
  const { pathname } = useLocation();
  const [eventName, setEventName] = useState<string>();
  return <OrganizerEventNameContext.Provider value={setEventName}>
    <div className="organizer-event">
      <EventNavigation key={pathname} eventId={eventId} name={name ?? eventName} />
      <div className="organizer-event-content">{children}</div>
    </div>
  </OrganizerEventNameContext.Provider>;
}

export function OrganizerEventLayout() {
  const { eventId } = useParams();
  return eventId ? <OrganizerEvent key={eventId} eventId={eventId}><Outlet /></OrganizerEvent> : <Outlet />;
}
