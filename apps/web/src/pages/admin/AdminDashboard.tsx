import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { eventSetupBlockers, type Event } from "@dance/schemas";
import { getEvents } from "../../api/events";
import { toUiError, type UiError } from "../../api/error";
import { useAuth } from "../../auth";
import { useTranslation } from "../../i18n/useTranslation";
import { Button, EmptyState, ErrorSummary, LoadingState } from "../../components/ui/Foundation";
import { eventDateRange, eventLocality } from "../../features/events/discovery";
import { organizerStageAction, stageKey } from "../../features/events/setup";
import { EventReviewSummary } from "../applications/EventReviewSummary";
import "../events/event-setup.css";

export default function AdminDashboard() {
  const { t, locale } = useTranslation();
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<UiError | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void getEvents()
      .then(result => { if (active) setEvents(result); })
      .catch((err: unknown) => { if (active) setError(toUiError(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);

  const ordered = events.map(event => ({ event, incomplete: eventSetupBlockers(event).length > 0 }));
  ordered.sort((a, b) => Number(b.event.stage === "LIVE") - Number(a.event.stage === "LIVE")
    || Number(b.incomplete) - Number(a.incomplete));

  return (
    <div className="event-workbench organizer-dashboard">
      <header className="organizer-dashboard-heading">
        <h1>{t("Setup.dashboard")}</h1>
        <Link className={`ui-button ${!loading && !error && !events.length ? "ui-button-primary" : "ui-button-secondary"}`} to="/events/new">
          {t("Events.createTitle")}
        </Link>
      </header>

      <ErrorSummary error={error} title={t("Events.loadError")} />
      {loading ? (
        <LoadingState label={t("Access.loading")} />
      ) : error ? (
        <Button variant="secondary" onClick={() => {
          setLoading(true);
          setError(null);
          setAttempt(value => value + 1);
        }}>
          {t("Shell.retry")}
        </Button>
      ) : !events.length ? (
        <EmptyState title={t("Events.noEventsYet")} description={t("Setup.noEvents")} />
      ) : (
        <ul className="event-collection">
          {ordered.map(({ event, incomplete }) => {
            const overview = `/events/${encodeURIComponent(event.id)}`;
            const target = `/admin${overview}`;
            const action = organizerStageAction[event.stage];
            const live = event.stage === "LIVE";
            const location = [event.venue, eventLocality(event, locale)].filter(Boolean).join(", ");
            return (
              <li className="event-row" key={event.id}>
                <div className="event-row-main">
                  <h2><Link to={overview}>{event.name}</Link></h2>
                  <div className="event-row-facts">
                    <p className="event-row-stage" data-live={live}>{t(stageKey[event.stage])}</p>
                    <p>{eventDateRange(event, locale, user?.preferredDateFormat)}</p>
                  </div>
                  {location && <p>{location}</p>}
                </div>
                <div className="event-row-task">
                  <Link className={`ui-button ${live ? "ui-button-primary" : "ui-button-tonal"}`} to={`${target}/${action.path}`} aria-label={`${t(action.label)}: ${event.name}`}>
                    {t(action.label)}
                  </Link>
                  {(incomplete || event.stage === "PRE_REGISTRATION") && <p>{t(incomplete ? "Setup.registrationDetailsMissing" : "Setup.ready")}</p>}
                  <div className="event-row-actions">
                    {action.path !== "setup" && <Link to={`${target}/setup`} aria-label={`${t("Setup.title")}: ${event.name}`}>{t("Setup.title")}</Link>}
                    {action.path !== "applications" && <Link to={`${target}/applications`} aria-label={`${t("Application.review")}: ${event.name}`}>{t("Application.review")}</Link>}
                  </div>
                </div>
                <EventReviewSummary eventId={event.id} eventName={event.name} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
