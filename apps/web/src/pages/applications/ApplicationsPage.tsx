import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Studio, Event, OnboardingDraftSchema } from "@dance/schemas";
import type { z } from "zod";
import { getMyStudios } from "../../api/studios";
import { getEvents } from "../../api/events";
import { readOnboarding } from "../../api/onboarding";
import { toUiError, type UiError } from "../../api/error";
import { Alert, Button, EmptyState, ErrorSummary, LoadingState, StatusBadge } from "../../components/ui/Foundation";
import { useTranslation } from "../../i18n/useTranslation";
import { useAuth } from "../../auth/useAuth";
import { studioWorkspacePath } from "../../auth/workspaces";
import { studioDisplayLabel } from "../../features/studios/labels";
import { ApprovalStates } from "./ApprovalStates";
import { applicationLinks, applicationOpen } from "./policy";
import "./application.css";

export default function ApplicationsPage() {
  const { user } = useAuth();
  return user ? <OwnedApplications key={user.id} userId={user.id} admin={user.isAdmin} /> : null;
}

function OwnedApplications({ userId, admin }: { userId: string; admin: boolean }) {
  const { t } = useTranslation();
  const [value, setValue] = useState<{ studios: Studio[]; events: Event[] } | null>(null);
  const [error, setError] = useState<UiError | null>(null); const [attempt, setAttempt] = useState(0);
  const [draft, setDraft] = useState<z.infer<typeof OnboardingDraftSchema> | null>();
  const [draftError, setDraftError] = useState(false);
  const [draftAttempt, setDraftAttempt] = useState(0);
  useEffect(() => { let active = true; void Promise.all([getMyStudios(), getEvents()]).then(([studios, events]) => { if (active) setValue({ studios: studios.filter(studio => studio.representatives.some(rep => rep.active && rep.userId === userId)), events }); }).catch((err: unknown) => { if (active) setError(toUiError(err)); }); return () => { active = false; }; }, [userId, attempt]);
  useEffect(() => {
    if (admin) return;
    let active = true;
    void readOnboarding({}).then(result => {
      if (active) setDraft(result.draft?.status === "DRAFT" ? result.draft : null);
    }).catch(() => { if (active) setDraftError(true); });
    return () => { active = false; };
  }, [admin, draftAttempt]);
  const savedDraft = admin ? null : draft;
  const applications = value?.studios.flatMap(studio => studio.registrations.map(registration => ({ studio, registration }))) ?? [];
  const draftEvent = value?.events.find(event => event.id === savedDraft?.intendedEventId);
  const canResume = draftEvent && applicationOpen(draftEvent) && !applications.some(({ registration }) => registration.eventId === draftEvent.id);
  const draftTarget = canResume ? `/events/${encodeURIComponent(draftEvent.id)}/register` : "/auth/onboarding";
  const currentEdition = <Link className="ui-button ui-button-secondary" to={studioWorkspacePath}>{t("DanceExpress.studioWorkspace")}</Link>;
  return <div className="event-workbench application-owned"><header className="event-masthead application-page-heading"><h1>{t("Application.title")}</h1>{value && (!!applications.length || !!savedDraft) && currentEdition}</header>
    <ErrorSummary error={error} title={t("Events.loadError")} />
    {error ? <Button onClick={() => { setError(null); setAttempt(value => value + 1); }}>{t("Shell.retry")}</Button> : !value ? <LoadingState label={t("Access.loading")} /> : <>
      {draftError && !admin && <Alert tone="warning"><p>{t("Application.draftUnavailable")}</p><Button variant="secondary" onClick={() => { setDraftError(false); setDraftAttempt(value => value + 1); }}>{t("Shell.retry")}</Button></Alert>}
      {!applications.length && !savedDraft && (savedDraft === undefined && !draftError
        ? <LoadingState label={t("Access.loading")} />
        : <EmptyState title={t("Application.none")} description={t("Application.emptyHelp")} action={currentEdition} />)}
      {(savedDraft || applications.length > 0) && <ul className="application-owned-list">
        {savedDraft && <li className="application-owned-draft">
          <div><h2>{savedDraft.details.studioName || t("Application.savedDraft")}</h2>{draftEvent && <p>{draftEvent.name}</p>}</div>
          {savedDraft.details.studioName && <StatusBadge tone="neutral">{t("Application.savedDraft")}</StatusBadge>}
          <Link className="ui-button ui-button-primary" to={draftTarget}>{t("Application.resume")}</Link>
        </li>}
        {applications.map(({ studio, registration }) => {
          const label = studioDisplayLabel(studio, value.studios);
          const links = applicationLinks(studio, registration);
          const needsAction = studio.approvalStatus === "REJECTED" || registration.status === "REJECTED" || registration.status === "CANCELLED";
          return <li key={registration.id}>
            <div><h2>{label}</h2><p>{value.events.find(event => event.id === registration.eventId)?.name}</p></div>
            <ApprovalStates organization={studio} event={registration} />
            <div className="application-owned-links">
              {links.entries && <Link className="ui-button ui-button-primary" to={links.entries}
                aria-label={`${t("Roster.entries")}: ${label}`}>{t("Roster.entries")}</Link>}
              <Link className={`ui-button ${needsAction ? "ui-button-primary" : "ui-button-secondary"}`} to={links.status}
                aria-label={needsAction ? t("Application.nextStepsFor", { studio: label }) : t("Application.viewStatusFor", { studio: label })}>
                {t(needsAction ? "Application.nextSteps" : "Application.viewStatus")}
              </Link>
            </div>
          </li>;
        })}
      </ul>}
    </>}
  </div>;
}
