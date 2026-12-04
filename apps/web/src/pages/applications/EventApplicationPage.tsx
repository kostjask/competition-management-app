import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import type { Event, StudioRegistration, OnboardingContextSchema } from "@dance/schemas";
import type { z } from "zod";
import { getEvent } from "../../api/events";
import { getStudios } from "../../api/studios";
import { readOnboarding } from "../../api/onboarding";
import { toUiError, type UiError } from "../../api/error";
import { useTranslation } from "../../i18n/useTranslation";
import { useAuth } from "../../auth/useAuth";
import { studioDisplayLabel } from "../../features/studios/labels";
import { Button, Alert, ErrorSummary } from "../../components/ui/Foundation";
import { ApplicationDetail } from "./ApplicationDetail";
import { ApplyForm } from "./ApplyForm";
import { applicationOpen } from "./policy";
import { eventDate } from "../../features/events/setup";
import "./application.css";

function EventApplication({ id }: { id: string }) {
  const { t, locale } = useTranslation(); const { user } = useAuth(); const [params, setParams] = useSearchParams();
  const [value, setValue] = useState<{ event: Event; rows: StudioRegistration[]; onboarding: z.infer<typeof OnboardingContextSchema> } | null>(null);
  const [error, setError] = useState<UiError | null>(null); const [attempt, setAttempt] = useState(0); const [created, setCreated] = useState(false);
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  useEffect(() => { let active = true; void Promise.all([getEvent(id), getStudios(id), readOnboarding({})]).then(([event, rows, onboarding]) => { if (active) setValue({ event, rows, onboarding }); }).catch((err: unknown) => { if (active) setError(toUiError(err)); }); return () => { active = false; }; }, [id, attempt]);
  const changed = useCallback(() => { void getStudios(id).then(rows => setValue(value => value ? { ...value, rows } : null)).catch(() => { /* Detail owns readback recovery. */ }); }, [id]);
  const selected = params.get("studio");
  const row = value?.rows.find(row => row.studioId === selected) ?? (!selected ? value?.rows[0] : undefined);
  const studios = value?.rows.map(row => row.studio) ?? [];
  const draft = value?.onboarding.draft?.status === "DRAFT" ? value.onboarding.draft : null;
  const wrongDraft = draft?.intendedEventId && draft.intendedEventId !== id ? draft.intendedEventId : null;
  return <div className="event-workbench application-studio"><Link className="ui-button ui-button-quiet application-back" to="/applications">{t("Application.title")}</Link><header className="event-masthead application-page-heading"><h1>{value?.event.name ?? t("Application.apply")}</h1><Link to={`/events/${encodeURIComponent(id)}`}>{t("Staff.eventDetails")}</Link></header>
    <ErrorSummary error={error} title={t("Events.loadError")} />{error && <Button onClick={() => { setError(null); setAttempt(value => value + 1); }}>{t("Shell.retry")}</Button>}
    {!value && !error && <div className="application-skeleton" role="status">{t("Access.loading")}</div>}
    {created && <Alert tone="success">{t("Application.saved")}</Alert>}
    {value && !error && <>
      {!row && <dl className="setup-grid application-event-facts"><div><dt>{t("Setup.timeZone")}</dt><dd>{value.event.timeZone}</dd></div><div><dt>{t("Setup.cutoff")}</dt><dd>{value.event.registrationDeadline ? eventDate(value.event.registrationDeadline, locale, value.event.timeZone) : t("Setup.noCutoff")}</dd></div></dl>}
      {value.rows.length > 1 && <ul className="application-queue">{value.rows.map(value => <li key={value.id}><Link to={`?studio=${encodeURIComponent(value.studioId)}`} aria-current={value.id === row?.id || undefined}>{studioDisplayLabel(value.studio, studios)}</Link></li>)}</ul>}
      {selected && !row ? <Alert tone="danger">{t("Shell.notFound")}</Alert> : row ? <ApplicationDetail key={row.studioId} event={value.event} row={row} studios={studios} admin={false} onChanged={changed} /> : user?.isAdmin ? <Link className="ui-button ui-button-primary" to={`/admin/events/${encodeURIComponent(id)}/applications`}>{t("Application.review")}</Link> : wrongDraft ? <Alert><p>{t("Application.otherDraft")}</p><Link className="ui-button ui-button-secondary" to={`/events/${encodeURIComponent(wrongDraft)}/register`}>{t("Application.resume")}</Link></Alert> : <>
        {!applicationOpen(value.event, now) && <Alert>{t("Setup.windowClosed")}</Alert>}
        <ApplyForm event={value.event} draft={draft} disabled={!applicationOpen(value.event, now)} onRefresh={async () => { const [event, rows] = await Promise.all([getEvent(id), getStudios(id)]); setValue(current => current ? { ...current, event, rows } : null); }} onCreated={row => { setValue({ ...value, rows: [...value.rows, row] }); setParams({ studio: row.studioId }, { replace: true }); setCreated(true); }} />
      </>}
    </>}
  </div>;
}
export default function EventApplicationPage() { const { id = "" } = useParams(); const { user } = useAuth(); return <EventApplication key={`${user?.id}-${id}`} id={id} />; }
