import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import type { Studio, WorkspaceLanding } from "@dance/schemas";
import { toUiError, type UiError } from "../../api/error";
import { readOnboarding } from "../../api/onboarding";
import { getMyStudios } from "../../api/studios";
import { Button, EmptyState, ErrorSummary, LoadingState } from "../../components/ui/Foundation";
import { studioDisplayLabel } from "../../features/studios/labels";
import { useTranslation } from "../../i18n/useTranslation";
import { ApprovalStates } from "./ApprovalStates";
import { applicationLinks } from "./policy";
import "./application.css";

type StudioEdition = Extract<WorkspaceLanding, { kind: "studio" }>;
type Registration = Studio["registrations"][number];

export default function CurrentStudioTask({ edition, userId, admin, retry }: { edition: StudioEdition; userId: string; admin: boolean; retry: () => void }) {
  const { t } = useTranslation();
  const [studios, setStudios] = useState<Studio[] | null>(null);
  const [draftEventId, setDraftEventId] = useState<string | null>();
  const [error, setError] = useState<UiError | null>(null);
  const { eventId, eventName, canApply } = edition;
  const eventPath = `/events/${encodeURIComponent(eventId)}`;

  useEffect(() => {
    let active = true;
    void getMyStudios().then(async result => {
      if (!active) return;
      const owned = result.filter(studio => studio.representatives.some(rep => rep.active && rep.userId === userId));
      setStudios(owned);
      if (admin || !canApply || owned.some(studio => studio.registrations.some(row => row.eventId === eventId))) return;
      const { draft } = await readOnboarding({});
      if (active) setDraftEventId(draft?.status === "DRAFT" ? draft.intendedEventId : null);
    }).catch((cause: unknown) => { if (active) setError(toUiError(cause)); });
    return () => { active = false; };
  }, [admin, canApply, eventId, userId]);

  function task(studio: Studio, registration: Registration) {
    const links = applicationLinks(studio, registration);
    return { to: links.entries ?? links.status, label: t(links.entries ? "Roster.entries" : "Application.viewStatus") };
  }

  if (error) return <>
    <ErrorSummary error={error} focusOnError="preserve-user-focus" title={t("DanceExpress.taskLoadError")} />
    <Button variant="secondary" onClick={retry}>{t("Shell.retry")}</Button>
  </>;
  if (!studios) return <LoadingState label={t("Access.loading")} />;
  const registrations = studios.flatMap(studio => studio.registrations.filter(row => row.eventId === eventId).map(registration => ({ studio, registration })));
  const [first] = registrations;
  if (registrations.length === 1 && first) return <Navigate to={task(first.studio, first.registration).to} replace />;
  if (registrations.length > 1) return <section aria-labelledby="dance-express-studios">
    <h2 id="dance-express-studios">{t("DanceExpress.chooseStudio")}</h2>
    <p>{eventName}</p>
    <ul className="application-owned-list">{registrations.map(({ studio, registration }) => {
      const name = studioDisplayLabel(studio, studios);
      const destination = task(studio, registration);
      return <li key={registration.id}>
        <h3>{name}</h3>
        <ApprovalStates organization={studio} event={registration} />
        <Link className="ui-button ui-button-secondary" to={destination.to} aria-label={`${destination.label}: ${name}`}>{destination.label}</Link>
      </li>;
    })}</ul>
  </section>;
  if (canApply && !admin) {
    if (draftEventId === undefined) return <LoadingState label={t("Access.loading")} />;
    if (draftEventId === eventId) return <Navigate to={`${eventPath}/register`} replace />;
    if (draftEventId) return <EmptyState title={eventName} description={t("Application.otherDraft")} />;
  }
  return <EmptyState title={eventName} description={t(canApply && !admin ? "DanceExpress.noApplication" : "Setup.windowClosed")}
    action={<Link className="ui-button ui-button-primary" to={canApply && !admin ? `${eventPath}/register` : eventPath}>
      {t(canApply && !admin ? "Application.apply" : "Staff.eventDetails")}
    </Link>} />;
}
