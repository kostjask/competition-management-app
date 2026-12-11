import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { eventAgeDate, performanceMissingFields, type Event, type Performance, type StudioRegistration } from "@dance/schemas";
import { getEvent } from "../../api/events";
import { getPerformances } from "../../api/performances";
import { getStudios } from "../../api/studios";
import { toUiError, type UiError } from "../../api/error";
import { Button, EmptyState, ErrorSummary, Field, Input } from "../../components/ui/Foundation";
import { useOrganizerEventName } from "../../components/layouts/organizerEventContext";
import { useTranslation } from "../../i18n/useTranslation";
import { studioDisplayLabel } from "../../features/studios/labels";
import "./performance-register.css";
import PerformanceHistory from "./PerformanceHistory";
import PerformanceDraftForm from "./PerformanceDraftForm";
import EntryReviewPanel from "./EntryReviewPanel";
import EntryConfiguration from "./EntryConfiguration";
import PerformanceEditor from "./PerformanceEditor";
import PerformanceLifecycle from "./PerformanceLifecycle";
const historyRegionId = "performance-history";

function Register({ eventId, studioId }: { eventId: string; studioId: string }) {
  const { t, locale } = useTranslation();
  const [data, setData] = useState<{ event: Event; rows: Performance[]; studios: StudioRegistration[]; key: string } | null>(null);
  const [error, setError] = useState<{ key: string; error: UiError } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [params, setParams] = useSearchParams();
  const state = params.get("state") === "withdrawn" ? "withdrawn" : "active";
  const requestKey = JSON.stringify([eventId, studioId, state]);
  const [lifecycle, setLifecycle] = useState<Performance | null>(null);
  useEffect(() => {
    let active = true;
    void Promise.all([getEvent(eventId), getPerformances(eventId, studioId || undefined, state), getStudios(eventId)])
      .then(([event, rows, studios]) => { if (active) { setData({ event, rows, studios, key: requestKey }); setError(null); } })
      .catch((err: unknown) => { if (active) setError({ key: requestKey, error: toUiError(err) }); });
    return () => { active = false; };
  }, [eventId, studioId, state, attempt, requestKey]);
  const selected = params.get("performance") ?? "";
  const editing = params.get("edit") ?? "";
  const value = data?.key === requestKey ? data : null;
  useOrganizerEventName(value?.event.name);
  const issue = error?.key === requestKey ? error.error : null;
  const studios = data?.event.id === eventId ? data.studios : [];
  const identities = studios.map(row => row.studio);
  const studioLabels = new Map(identities.map(studio => [studio.id, studioDisplayLabel(studio, identities)]));
  const search = params.get("q") ?? "";
  const rows = value?.rows.filter(row => (row.title ?? t("Performance.untitled")).toLocaleLowerCase(locale).includes(search.trim().toLocaleLowerCase(locale))) ?? [];
  function changeFilter(key: string, value: string) {
    setParams(current => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value); else next.delete(key);
      if (key !== "q") { next.delete("edit"); next.delete("performance"); }
      return next;
    }, { replace: key === "q" });
  }
  return <>
    <header className="event-masthead"><div><h1>{t("Performance.title")}</h1><p>{value?.event.name}</p></div>
    </header>
    <p>{t("Performance.help")}</p>
    <div className="entry-checkpoint-switch">{(["rules", "review"] as const).map(task => {
      const open = params.get("entry") === task && (task === "rules" || state === "active");
      return <Button key={task} variant={open ? "tonal" : "quiet"} aria-expanded={open} onClick={() => setParams(current => {
        const next = new URLSearchParams(current);
        if (open) next.delete("entry"); else next.set("entry", task);
        if (task === "review") next.delete("state");
        return next;
      })}>{t(`Entry.${task}`)}</Button>;
    })}</div>
    {value && params.get("entry") === "rules" && <EntryConfiguration key={`configuration:${eventId}`} event={value.event} />}
    {value && state === "active" && params.get("entry") === "review" && (studioId ? <EntryReviewPanel key={`${eventId}:${studioId}`} eventId={eventId} studioId={studioId} zone={value.event.timeZone} entries={value.rows} changed={async () => {
      const rows = await getPerformances(eventId, studioId);
      setData(current => current?.key === requestKey ? { ...current, rows } : current);
    }} /> : <p>{t("Entry.selectStudio")}</p>)}
    {value && <p className="performance-date-policy">{t("Performance.agePolicy")} <time dateTime={eventAgeDate(value.event.startsAt, value.event.timeZone)}>{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: value.event.timeZone }).format(new Date(value.event.startsAt))}</time> ({value.event.timeZone}). {t("Performance.leapPolicy")}</p>}
    <div className="performance-filter">
      <Field id="performance-search" label={t("Entry.search")}>{attrs => <Input {...attrs} type="search" value={search} maxLength={200} onChange={event => changeFilter("q", event.target.value)} />}</Field>
      <Field id="performance-state" label={t("Entry.entryState")}>{attrs => <select {...attrs} className="ui-input" value={state} onChange={event => changeFilter("state", event.target.value)}>
        <option value="active">{t("Entry.activeState")}</option><option value="withdrawn">{t("Entry.withdrawnState")}</option>
      </select>}</Field>
      <Field id="performance-studio" label={t("Performance.filter")}>{attrs => <select {...attrs} className="ui-input" value={studioId}
        onChange={event => changeFilter("studio", event.target.value)}>
        <option value="">{t("Performance.all")}</option>
        {studioId && !studios.some(row => row.studioId === studioId) && <option value={studioId}>{t("Performance.unavailable")}</option>}
        {studios.map(row => <option key={row.id} value={row.studioId}>{studioLabels.get(row.studioId)}</option>)}
      </select>}</Field>
      {(studioId || search || state === "withdrawn") && <Button variant="quiet" onClick={() => {
        document.getElementById("performance-search")?.focus();
        setParams(current => {
          const next = new URLSearchParams(current);
          for (const key of ["q", "studio", "state", "edit", "performance"]) next.delete(key);
          return next;
        });
      }}>{t(search || state === "withdrawn" ? "Entry.clearFilters" : "Performance.clear")}</Button>}
    </div>
    {issue ? <section><ErrorSummary error={issue} title={t("Events.loadError")} /><Button onClick={() => { setError(null); setData(null); setAttempt(value => value + 1); }}>{t("Shell.retry")}</Button></section>
      : !value ? <div className="performance-skeleton" role="status"><p>{t("Access.loading")}</p>
        <div aria-hidden="true">{[0, 1, 2].map(row => <div className="performance-skeleton-row" key={row}><span /><span /><span /></div>)}</div>
      </div>
        : !rows.length ? search.trim() && value.rows.length ? <EmptyState title={t("Performance.noMatch")} description={t("Entry.noSearchResults")} />
          : <EmptyState title={t(state === "withdrawn" ? "Entry.noWithdrawn" : studioId ? "Performance.noMatch" : "Performance.none")} description={t(state === "withdrawn" ? "Entry.noWithdrawnHelp" : "Performance.empty")} />
          : <table className="performance-register">
            <caption className="sr-only">{t("Performance.title")}</caption>
            <thead><tr><th scope="col">{t("Performance.performance")}</th><th scope="col">{t("Performance.owner")}</th><th scope="col">{t("Performance.participants")}</th></tr></thead>
            <tbody>{rows.map(row => <tr key={row.id}>
              <th scope="row">{row.title ?? t("Performance.untitled")}{row.capture?.source !== "UNAVAILABLE" && <span className="performance-completeness">{performanceMissingFields(row).length
                ? <>{t("Performance.missing")} {performanceMissingFields(row).map(field => t(`Performance.missing_${field}`)).join(", ")}</>
                : t("Performance.fieldsPresent")}</span>}
                <span className="performance-completeness">{t(row.orderOnStage === null ? "Performance.unscheduled" : "Performance.scheduled")}</span>
                {!row.archived && <span className="performance-row-action"><Button id={`edit-${row.id}`} variant="quiet" aria-expanded={editing === row.id} onClick={() => setParams(current => { const next = new URLSearchParams(current); next.set("edit", row.id); return next; })}>{t("Entry.edit")}</Button></span>}
                <span className="performance-row-action"><Button id={`lifecycle-${row.id}`} variant="quiet" disabled={lifecycle !== null} onClick={() => setLifecycle(row)}>{t(row.archived ? "Entry.restore" : "Entry.withdraw")}</Button></span>
                <span className="performance-row-action"><Button id={`history-${row.id}`} variant="quiet" aria-expanded={selected === row.id} aria-controls={selected === row.id ? historyRegionId : undefined}
                onClick={() => setParams(params => { const next = new URLSearchParams(params); next.set("performance", row.id); return next; })}>{t("Performance.history")} {new Intl.NumberFormat(locale).format(row.revision)}</Button></span></th>
              <td data-label={t("Performance.owner")}><Link to={`/admin/events/${encodeURIComponent(eventId)}/applications?studio=${encodeURIComponent(row.studioId)}`}>
                {row.capture?.source === "REVISION" ? row.capture.studioName : !row.capture && value.studios.some(studio => studio.id === row.registrationId && studio.studioId === row.studioId)
                  ? studioLabels.get(row.studioId) : t("Performance.unavailable")}
              </Link></td>
              <td data-label={t("Performance.participants")}>{row.capture?.source === "UNAVAILABLE" ? t("Performance.captureUnavailable") : new Intl.NumberFormat(locale).format(row.participants.length)}</td>
            </tr>)}</tbody>
          </table>}
    {lifecycle && <PerformanceLifecycle key={lifecycle.id} row={lifecycle} refresh={async () => {
      const rows = await getPerformances(eventId, studioId || undefined, state);
      setData(current => current?.key === requestKey ? { ...current, rows } : current);
    }} close={() => { const id = lifecycle.id; setLifecycle(null); (document.getElementById(`lifecycle-${id}`) ?? document.getElementById("performance-state"))?.focus(); }} />}
    {value && value.rows.filter(row => row.id === editing && !row.archived).map(row => <PerformanceEditor key={row.id} row={row} saved={saved => {
      setData(current => current && { ...current, rows: current.rows.map(existing => existing.id === saved.id ? saved : existing) });
    }} close={() => { setParams(current => { const next = new URLSearchParams(current); next.delete("edit"); return next; }); document.getElementById(`edit-${row.id}`)?.focus(); }} />)}
    <PerformanceDraftForm key={eventId} eventId={eventId} studios={studios} withdrawnView={state === "withdrawn"} ready={state === "active" && !!value && !issue} saved={row => {
      setData(current => current && current.event.id === eventId ? { ...current,
        rows: current.key === requestKey && state === "active" && (!studioId || row.studioId === studioId) ? [row, ...current.rows.filter(existing => existing.id !== row.id)] : current.rows,
      } : current);
    }} />
    {selected && value && !issue && <PerformanceHistory key={`${eventId}:${studioId}:${selected}`} eventId={eventId} performanceId={selected}
      close={() => { setParams(params => { const next = new URLSearchParams(params); next.delete("performance"); return next; });
        document.getElementById(`history-${selected}`)?.focus(); }} />}
  </>;
}

export default function PerformanceRegister() {
  const { eventId = "" } = useParams();
  const [params] = useSearchParams();
  const studioId = params.get("studio") ?? "";
  return <div className="event-workbench"><Register eventId={eventId} studioId={studioId} /></div>;
}
