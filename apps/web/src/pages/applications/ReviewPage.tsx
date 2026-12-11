import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import type { Event, StudioRegistration } from "@dance/schemas";
import { getEvent } from "../../api/events";
import { getStudios } from "../../api/studios";
import { toUiError, type UiError } from "../../api/error";
import { Button, EmptyState, ErrorSummary, Field, Input } from "../../components/ui/Foundation";
import { useOrganizerEventName } from "../../components/layouts/organizerEventContext";
import { studioDisplayLabel } from "../../features/studios/labels";
import { useTranslation } from "../../i18n/useTranslation";
import { ApplicationDetail } from "./ApplicationDetail";
import { ApprovalStates } from "./ApprovalStates";
import { statusKey } from "./policy";
import "./application.css";

export default function ReviewPage() {
  const { eventId = "" } = useParams(); const { t, locale } = useTranslation(); const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [value, setValue] = useState<{ event: Event; rows: StudioRegistration[] } | null>(null); const [error, setError] = useState<UiError | null>(null); const [attempt, setAttempt] = useState(0);
  useOrganizerEventName(value?.event.name);
  useEffect(() => { let active = true; void Promise.all([getEvent(eventId), getStudios(eventId)]).then(([event, rows]) => { if (active) setValue({ event, rows }); }).catch((err: unknown) => { if (active) setError(toUiError(err)); }); return () => { active = false; }; }, [eventId, attempt]);
  const changed = useCallback(() => { void getStudios(eventId).then(rows => setValue(value => value ? { ...value, rows } : null)).catch(() => { /* Detail owns readback recovery. */ }); }, [eventId]);
  const axis = params.get("axis") === "EVENT" ? "EVENT" : "ORGANIZATION";
  const requestedFilter = params.get("status");
  const filter = requestedFilter && (requestedFilter === "ALL" || Object.hasOwn(statusKey, requestedFilter)) ? requestedFilter : "PENDING";
  const query = search.trim().toLocaleLowerCase(locale);
  const studios = value?.rows.map(row => row.studio) ?? [];
  const rows = value?.rows.filter(row => (filter === "ALL" || (axis === "ORGANIZATION" ? row.studio.approvalStatus : row.status) === filter) &&
    (!query || [row.studio.name, row.studio.city, row.studio.country, row.studioId].some(field => field?.toLocaleLowerCase(locale).includes(query)))) ?? [];
  const studioId = params.get("studio");
  const selected = value?.rows.find(row => row.studioId === studioId);
  const queueHeading = useRef<HTMLHeadingElement>(null);
  const previousStudio = useRef(studioId);
  useEffect(() => {
    if (previousStudio.current !== null && studioId === null) queueHeading.current?.focus();
    previousStudio.current = studioId;
  }, [studioId]);
  const queueParams = new URLSearchParams(params);
  queueParams.delete("studio");
  const change = (key: string, value: string) => { const next = new URLSearchParams(params); next.set(key, value); setParams(next); };
  return <div className="event-workbench application-review" data-detail={studioId !== null}>
    <header className="event-masthead application-page-heading"><div><h1>{t("Application.review")}</h1><p>{value?.event.name}</p></div></header>
    <ErrorSummary error={error} title={t("Events.loadError")} />{error && <Button onClick={() => { setError(null); setAttempt(value => value + 1); }}>{t("Shell.retry")}</Button>}
    {!value && !error && <div className="application-skeleton" role="status">{t("Access.loading")}</div>}
    {value && !error && <div className="application-layout"><section className="application-review-queue" aria-labelledby="review-queue-heading">
    <h2 id="review-queue-heading" tabIndex={-1} ref={queueHeading}>{t("Application.queue")}</h2>
    <div className="application-controls">
      <Field id="review-axis" label={t("Application.axis")}>{attrs => <select {...attrs} className="ui-input" value={axis} onChange={event => change("axis", event.target.value)}><option value="ORGANIZATION">{t("Application.organization")}</option><option value="EVENT">{t("Application.event")}</option></select>}</Field>
      <Field id="review-filter" label={t("Application.filter")}>{attrs => <select {...attrs} className="ui-input" value={filter} onChange={event => change("status", event.target.value)}><option value="ALL">{t("Application.all")}</option>{Object.entries(statusKey).map(([value, key]) => <option key={value} value={value}>{t(key)}</option>)}</select>}</Field>
      <Field id="review-search" label={t("Application.searchStudio")}>{attrs => <Input {...attrs} type="search" value={search} onChange={event => setSearch(event.target.value)} />}</Field>
    </div>
      {!rows.length ? <EmptyState title={t(value.rows.length ? "Application.noMatch" : "Application.none")} description={t(value.rows.length ? "Application.noMatchHelp" : "Application.reviewEmpty")} action={value.rows.length ? <Button variant="quiet" onClick={() => { setSearch(""); change("status", "ALL"); document.getElementById("review-search")?.focus(); }}>{t("Application.showAll")}</Button> : undefined} /> :
        <ul className="application-queue">{rows.map(row => {
          const next = new URLSearchParams(params);
          next.set("studio", row.studioId);
          return <li key={row.id}>
            <Link to={`?${next.toString()}`} aria-current={selected?.id === row.id || undefined}>{studioDisplayLabel(row.studio, studios)}</Link>
            <ApprovalStates organization={row.studio} event={row} />
          </li>;
        })}</ul>}
    </section>
      <section className="application-review-detail" aria-label={t("Application.review")}>
        {studioId !== null && <Link className="ui-button ui-button-quiet application-back" to={{ search: queueParams.toString() }}>{t("Application.backToQueue")}</Link>}
        {selected && !rows.includes(selected) && <p className="ui-help" role="status">{t("Application.keepOpen")}</p>}
        {selected ? <ApplicationDetail key={`${eventId}-${selected.studioId}`} event={value.event} row={selected} studios={studios} admin priority={axis} onChanged={changed} />
          : studioId !== null ? <h2>{t("Shell.notFound")}</h2> : <p>{t("Application.reviewHelp")}</p>}
      </section>
    </div>}
  </div>;
}
