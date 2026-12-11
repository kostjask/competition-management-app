import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import type { ResultsCommand, ResultsReceipt, ResultsSnapshot, ResultsWorkspace } from "@dance/schemas";
import { getResults, saveResults } from "../../api/results";
import { ApiError, toUiError, type UiError } from "../../api/error";
import { useAuth } from "../../auth/useAuth";
import { Button, ErrorSummary, Field } from "../../components/ui/Foundation";
import { useOrganizerEventName } from "../../components/layouts/organizerEventContext";
import { stageKey } from "../../features/events/setup";
import { useTranslation } from "../../i18n/useTranslation";
import { useUnsaved } from "../entries/useUnsaved";
import EntryLoading from "../performances/EntryLoading";
import "./results.css";

type Entries = ResultsSnapshot["ungrouped"];
type FinalizationReview = NonNullable<ResultsWorkspace["saved"]>;
const groupName = (group: ResultsSnapshot["groups"][number]) => [group.category.name, group.ageGroup.name, group.format.name].join(" / ");

function RankingTable({ entries, name }: { entries: Entries; name: string }) {
  const { t, locale } = useTranslation();
  const score = new Intl.NumberFormat(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const rank = new Intl.NumberFormat(locale);
  const counts = new Map<number, number>();
  for (const entry of entries) if (entry.rank !== null) counts.set(entry.rank, (counts.get(entry.rank) ?? 0) + 1);
  return <table className="results-table">
    <caption>{name}</caption>
    <thead><tr><th scope="col">{t("Results.rank")}</th><th scope="col">{t("Results.performance")}</th><th scope="col">{t("Results.total")}</th></tr></thead>
    <tbody>{entries.map(entry => <tr key={entry.performanceId}>
      <td>{entry.rank === null ? "—" : rank.format(entry.rank)}</td>
      <th scope="row">{entry.title ?? t("Performance.untitled")}
        {entry.rank !== null && (counts.get(entry.rank) ?? 0) > 1 && <small>{t("Results.tie")}</small>}
        {entry.state !== "RANKABLE" && <small>{t(`Results.${entry.state}`)}</small>}
        {entry.state === "PENDING" && entry.required > 0 && <small>{t("Results.sheets")} {rank.format(entry.submitted)}/{rank.format(entry.required)}</small>}
      </th>
      <td>{entry.total === null ? "—" : score.format(Number(entry.total))}
        {entry.deduction && Number(entry.deduction) > 0 && <small>{t("Results.deduction")} {score.format(Number(entry.deduction))}</small>}
      </td>
    </tr>)}</tbody>
  </table>;
}

function Workspace({ eventId }: { eventId: string }) {
  const { t, locale } = useTranslation();
  const { sessionExpired, user } = useAuth();
  const [params, setParams] = useSearchParams();
  const revision = params.get("revision") ?? undefined;
  const [load, setLoad] = useState<{ generation: number; operationId?: string }>({ generation: 0 });
  const [read, setRead] = useState<{ account: typeof user; generation: number; revision?: string; value: ResultsWorkspace } | null>(null);
  const [error, setError] = useState<UiError | null>(null);
  const [pending, setPending] = useState<ResultsCommand | null>(null);
  const [ack, setAck] = useState<ResultsReceipt | null>(null);
  const [working, setWorking] = useState(false);
  const [compared, setCompared] = useState(false);
  const [review, setReview] = useState<FinalizationReview | null>(null);
  const action = useRef<AbortController | null>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const receiptHeading = useRef<HTMLParagraphElement>(null);
  useUnsaved(!!pending || !!review);

  useEffect(() => () => { action.current?.abort(); }, []);
  useEffect(() => { if (ack) receiptHeading.current?.focus(); }, [ack]);
  useEffect(() => {
    if (sessionExpired) return;
    const abort = new AbortController();
    void getResults(eventId, { revision, operationId: load.operationId }, abort.signal).then(value => {
      if (abort.signal.aborted) return;
      setRead({ account: user, generation: load.generation, revision, value });
      if (load.operationId && value.receipt?.operationId === load.operationId) {
        setAck(value.receipt);
        setPending(current => current?.operationId === load.operationId ? null : current);
      } else if (load.operationId) setCompared(true);
    }).catch(reason => {
      if (abort.signal.aborted) return;
      if (reason instanceof ApiError && [403, 404].includes(reason.statusCode)) setReview(null);
      setError(toUiError(reason));
    });
    return () => abort.abort();
  }, [eventId, load, revision, sessionExpired, user]);

  const authorizedRead = !sessionExpired && read && read.account === user && read.generation === load.generation ? read : null;
  const value = authorizedRead && authorizedRead.revision === revision ? authorizedRead.value : null;
  const pickerValue = value ?? (error ? null : authorizedRead?.value);
  useOrganizerEventName(pickerValue?.eventName);
  const latest = value?.revisions[0];
  const saved = value?.saved;
  const snapshot = value ? review?.snapshot ?? (revision || !value.current ? saved?.snapshot : value.current.snapshot) : undefined;
  const historic = !!revision || !value?.current;
  const canEdit = !!value?.current && !historic && !working && !pending && !error;
  const matches = !!latest && !!saved && saved.revision === latest.revision && saved.source === latest.source && saved.source === value?.current?.source;
  const complete = !!value?.current && value.current.snapshot.blockers.length === 0;
  const matchesReview = !!review && matches && latest.revision === review.revision && latest.source === review.source;
  const groups = snapshot ? [...snapshot.groups].sort((a, b) => groupName(a).localeCompare(groupName(b), locale)) : [];
  const selected = groups.find(group => group.id === params.get("group")) ?? groups[0];
  const date = (time: string, zone = snapshot?.timeZone ?? pickerValue?.saved?.snapshot.timeZone ?? "UTC") => new Intl.DateTimeFormat(locale, {
    dateStyle: "medium", timeStyle: "short", timeZone: zone,
  }).format(new Date(time));
  const number = new Intl.NumberFormat(locale);
  useEffect(() => { if (review && value) confirmation.current?.focus(); }, [review, value]);

  function refresh(operationId?: string) {
    setError(null);
    setCompared(false);
    setReview(null);
    setLoad(previous => ({ generation: previous.generation + 1, operationId }));
  }

  async function execute(command: ResultsCommand) {
    if (action.current || sessionExpired) return;
    const abort = new AbortController();
    action.current = abort;
    setWorking(true);
    setReview(null);
    setCompared(false);
    setError(null);
    setPending(command);
    setAck(null);
    try {
      const receipt = await saveResults(eventId, command, abort.signal);
      if (abort.signal.aborted) return;
      setAck(receipt);
      setPending(null);
      refresh();
    } catch (reason) {
      if (abort.signal.aborted) return;
      if (reason instanceof ApiError && [401, 403].includes(reason.statusCode)) setRead(null);
      setError(toUiError(reason));
    } finally {
      if (action.current === abort) action.current = null;
      if (!abort.signal.aborted) setWorking(false);
    }
  }

  function calculate() {
    if (!canEdit || !complete || !value.current) return;
    void execute({ action: "CALCULATE", operationId: crypto.randomUUID(), expectedRevision: latest?.revision ?? 0, source: value.current.source });
  }

  function finalize() {
    if (!review || !matchesReview || !canEdit || !complete) return;
    void execute({ action: "FINALIZE", operationId: crypto.randomUUID(), expectedRevision: review.revision, source: review.source });
  }

  const recovering = !!error || (!!pending && !working);
  const canResolve = !!pending && compared && !!value && !error;
  const finalized = value?.finalized ?? (ack?.action === "FINALIZE" ? ack : null);
  const outcome = finalized ?? ack;
  const refreshButton = <Button variant="quiet" disabled={working || sessionExpired} onClick={() => refresh(pending?.operationId)}>{t("Results.refresh")}</Button>;

  return <div className="event-workbench results-workbench">
    <header className="event-masthead"><div><h1>{t("Results.title")}</h1>{pickerValue && <p>{snapshot?.eventName ?? pickerValue.eventName}</p>}</div>
      <div className="results-access"><span>{t("Results.privateReview")}</span>{pickerValue && <span>{t(stageKey[pickerValue.stage])}</span>}</div>
    </header>
    {recovering && <section className="results-recovery" aria-labelledby="results-recovery-title">
      <h2 id="results-recovery-title">{t("Results.recovery")}</h2>
      <ErrorSummary title={t("Entry.error")} error={error} />
      {pending && <p role="status">{t(canResolve ? "Results.noReceipt" : "Results.uncertain")}</p>}
      <div className="ui-actions">{canResolve && <Button onClick={() => { void execute(pending); }}>{t("Entry.retry")}</Button>}
        {canResolve && <Button variant="secondary" onClick={() => { setPending(null); setCompared(false); }}>{t("Results.useServer")}</Button>}
        {refreshButton}
      </div>
    </section>}
    {working && <p role="status">{t("Access.loading")}</p>}
    {outcome && !sessionExpired && <p ref={receiptHeading} tabIndex={-1} className="results-outcome" role={ack && (!finalized || ack.action === "FINALIZE") ? "status" : undefined}>
      <strong>{t(finalized ? "Results.finalized" : "Results.saved")}</strong>
      <span>{t("Results.revision")} {number.format(outcome.revision)}</span>
      <time dateTime={outcome.createdAt}>{date(outcome.createdAt, snapshot?.timeZone ?? read?.value.saved?.snapshot.timeZone ?? read?.value.current?.snapshot.timeZone)}</time>
    </p>}

    {pickerValue && <div className="results-selection">
      {(pickerValue.current || pickerValue.revisions.length > 0) && <Field id="result-revision" label={t("Results.calculation")}>{attrs =>
        <select {...attrs} className="ui-input" value={review?.revision.toString() ?? revision ?? ""} disabled={!!pending || !!review || !pickerValue.revisions.length}
          onChange={event => {
            setError(null);
            const target = event.target.value;
            setParams(current => {
              const next = new URLSearchParams(current);
              if (target) next.set("revision", target); else next.delete("revision");
              return next;
            });
          }}>
          <option value="">{t(pickerValue.current ? "Results.current" : "Results.latest")}</option>
          {pickerValue.revisions.map(row => <option key={row.revision} value={row.revision}>{t("Results.revision")} {number.format(row.revision)} ({date(row.createdAt)})</option>)}
        </select>}</Field>}
      {selected && <Field id="result-group" label={t("Results.group")}>{attrs => <select {...attrs} className="ui-input" value={selected.id} disabled={!!review}
        onChange={event => {
          const target = event.target.value;
          setParams(current => { const next = new URLSearchParams(current); next.set("group", target); return next; });
        }}>{groups.map(group => <option key={group.id} value={group.id}>{groupName(group)}</option>)}</select>}</Field>}
      {!recovering && !review && value && refreshButton}
    </div>}

    {!value && !error && !sessionExpired && <EntryLoading />}
    {value && <>
      {historic && saved && <div className="results-saved-context"><strong>{t("Results.savedRevision")} {number.format(saved.revision)}</strong>
        <time dateTime={saved.createdAt}>{date(saved.createdAt)}</time></div>}
      {!historic && snapshot && !review && <section className="results-signoff" aria-labelledby="results-signoff-title">
        <div><h2 id="results-signoff-title">{t("Results.signoff")}</h2>
          <p className="results-readiness">{t(!complete ? "Results.blockers" : matches ? "Results.readyFinalize" : "Results.readySave")}</p>
          {complete ? <p>{t("Results.ready")}</p> : <ul>{snapshot.blockers.map(issue => <li key={`${issue.kind}:${issue.performanceId}`}>
            {issue.performanceId && <strong>{issue.title ?? t("Performance.untitled")} </strong>}{t(`Results.${issue.kind}`)}
          </li>)}</ul>}
          {latest && !matches && <p>{t("Results.needsSave")}</p>}
          {matches && <p className="ui-help">{t("Results.savedRevision")} {number.format(latest.revision)} · <time dateTime={latest.createdAt}>{date(latest.createdAt)}</time></p>}
        </div>
        <div ref={actions} className="results-action">
          {matches ? <Button variant="secondary" disabled={!canEdit || !complete} onClick={() => setReview(saved)}>{t("Results.finalize")}</Button>
            : <Button disabled={!canEdit || !complete} onClick={calculate}>{t("Results.save")}</Button>}
        </div>
      </section>}
      {review && <section className="results-confirm" aria-labelledby="results-confirm-title">
        <h2 ref={confirmation} tabIndex={-1} id="results-confirm-title">{t("Results.revision")} {number.format(review.revision)}</h2>
        <p className="results-evidence ui-help"><time dateTime={review.createdAt}>{date(review.createdAt, review.snapshot.timeZone)}</time>
          <span>{t("Results.groupCount", { count: review.snapshot.groups.length })}</span><span>{t("Results.scoringComplete")}</span></p>
        <p>{t("Results.confirmEffect")}</p>
        {!matchesReview && <p role="status">{t("Results.confirmChanged")}</p>}
        <div className="ui-actions">
          <Button disabled={!canEdit || !complete || !matchesReview} onClick={finalize}>{t("Results.confirm")}</Button>
          <Button variant="quiet" onClick={() => { setReview(null); requestAnimationFrame(() => actions.current?.querySelector("button")?.focus()); }}>{t("Common.cancel")}</Button>
        </div>
      </section>}
      {!snapshot && <p>{t(["FINALIZED", "ENDED", "CANCELLED"].includes(value.stage) ? "Results.terminalEmpty" : "Results.empty")}</p>}
      {snapshot && (selected || snapshot.ungrouped.length > 0) && <section className="results-ranking" aria-labelledby="results-ranking-title">
        <h2 id="results-ranking-title">{t("Results.ranking")}</h2>
        {selected && <>
          {selected.entries.some(entry => entry.state === "PENDING") && <p>{t("Results.withheld")}</p>}
          <RankingTable entries={selected.entries} name={groupName(selected)} />
        </>}
        {!!snapshot.ungrouped.length && <RankingTable entries={snapshot.ungrouped} name={t("Results.ungrouped")} />}
      </section>}
    </>}
  </div>;
}

export default function ResultsPage() {
  const { eventId = "" } = useParams();
  const { user } = useAuth();
  return <Workspace key={`${user?.id}:${eventId}`} eventId={eventId} />;
}
