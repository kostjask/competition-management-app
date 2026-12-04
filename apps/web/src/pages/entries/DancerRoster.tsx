import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import type { Dancer, EntryContext } from "@dance/schemas";
import { getStudio } from "../../api/studios";
import { getDancers } from "../../api/dancers";
import { getEntryContext } from "../../api/entry-workflow";
import { toUiError, type UiError } from "../../api/error";
import { Button, EmptyState, ErrorSummary, Field, Input } from "../../components/ui/Foundation";
import { useTranslation } from "../../i18n/useTranslation";
import { formatCalendarDate } from "../../i18n/format";
import { useAuth } from "../../auth/useAuth";
import EntryLoading from "../performances/EntryLoading";
import DancerEditor from "./DancerEditor";
import "./entries.css";

function Roster({ studioId }: { studioId: string }) {
  const { t, locale } = useTranslation(); const [params, setParams] = useSearchParams();
  const [value, setValue] = useState<{ rows: Dancer[]; context: EntryContext } | null>(null);
  const [error, setError] = useState<UiError | null>(null); const [attempt, setAttempt] = useState(0); const [dirty, setDirty] = useState(false);
  const dirtyChanged = useCallback((next: boolean) => setDirty(next), []);
  const [notice, setNotice] = useState<"saved" | "archived" | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
  useEffect(() => { let active = true;
    void getStudio(studioId).then(async studio => {
      const [rows, context] = await Promise.all([getDancers(studioId), getEntryContext(studio.eventId, studioId)]);
      if (active) { setValue({ rows, context }); setError(null); }
    }).catch((err: unknown) => { if (active) setError(toUiError(err)); }); return () => { active = false; };
  }, [studioId, attempt]);
  const selected = params.get("dancer"); const search = params.get("q") ?? "";
  const returnFocus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (selected || !returnFocus.current) return;
    (document.getElementById(returnFocus.current) ?? document.getElementById("roster-add"))?.focus();
    returnFocus.current = null;
  }, [selected]);
  const rows = value?.rows.filter(row => `${row.firstName} ${row.lastName}`.toLocaleLowerCase(locale).includes(search.toLocaleLowerCase(locale))) ?? [];
  const mayLeave = () => !dirty || window.confirm(t("Roster.discard"));
  function select(id: string | null, confirmed = false) {
    if (id === selected || (!confirmed && !mayLeave())) return;
    setDirty(false); setNotice(null); setCreatedId(null); setParams(current => { const next = new URLSearchParams(current); if (id) next.set("dancer", id); else next.delete("dancer"); return next; });
  }
  const editor = selected && selected !== "new" ? value?.rows.find(row => row.id === selected) : null;
  const editing = selected === "new" || !!editor;
  function closeEditor(focusId: string) {
    returnFocus.current = focusId;
    select(null, true);
  }
  return <div className="event-workbench studio-workbench"><header className="event-masthead"><div><h1>{t("Roster.title")}</h1>
    {value && <p>{value.context.eventName}{value.context.studioName && <> · {value.context.studioName}</>}</p>}</div>
    {value && <Link className="ui-button ui-button-quiet" to={`/events/${value.context.eventId}/studios/${studioId}/performances`}>{t("Roster.entries")}</Link>}</header>
    <ErrorSummary error={error} title={t("Events.loadError")} />
    {error && <Button onClick={() => { setError(null); setAttempt(value => value + 1); }}>{t("Shell.retry")}</Button>}
    {!value ? !error && <EntryLoading /> : <>
      {notice && <p role="status">{t(notice === "archived" ? "Roster.archived" : "Entry.saved")}</p>}
      {!value.context.writableFields.includes("roster") && <p className="entry-context">{t("Roster.locked")}</p>}
      <div className={editing ? "roster-workspace roster-workspace--editing" : "roster-workspace"}>
      <div className="roster-list">
      <div className="studio-list-toolbar"><Field id="roster-search" label={t("Roster.search")}>{attrs => <Input {...attrs} type="search" value={search} maxLength={200} onChange={event => setParams(current => { const next = new URLSearchParams(current); if (event.target.value) next.set("q", event.target.value); else next.delete("q"); return next; }, { replace: true })} />}</Field>
        <Button id="roster-add" disabled={!!error || selected === "new" || !value.context.writableFields.includes("roster")} onClick={() => select("new")}>{t("Roster.add")}</Button></div>
      <p className="ui-help">{t("Roster.ageDate")} · <time dateTime={value.context.ageDate}>{formatCalendarDate(value.context.ageDate, locale)}</time></p>
      {!rows.length ? <EmptyState title={t(search ? "Roster.noMatch" : "Roster.none")} description={t("Roster.empty")} /> : <table className="performance-register"><caption className="sr-only">{t("Roster.title")}</caption>
        <thead><tr><th scope="col">{t("Roster.name")}</th><th scope="col">{t("Roster.birthDate")}</th><th scope="col"><span className="sr-only">{t("Entry.edit")}</span></th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.id}><th scope="row">{row.firstName} {row.lastName}</th><td data-label={t("Roster.birthDate")}><time dateTime={row.birthDate}>{formatCalendarDate(row.birthDate, locale)}</time></td><td>
          <Button id={`dancer-open-${row.id}`} variant="quiet" onClick={() => select(selected === "new" && createdId === row.id ? "new" : row.id)} aria-expanded={(selected === "new" ? createdId : selected) === row.id} aria-label={`${t("Roster.edit")}: ${row.firstName} ${row.lastName}`}>{t("Entry.edit")}</Button></td></tr>)}</tbody>
      </table>}
      </div>
      {selected && (selected === "new" || editor) && <DancerEditor key={selected} row={editor ?? null} studioId={studioId} editable={!error && value.context.writableFields.includes("roster")} dirtyChanged={dirtyChanged}
        saved={(row, archived) => {
          setValue(current => current && { ...current, rows: archived ? current.rows.filter(value => value.id !== row.id)
            : current.rows.some(value => value.id === row.id) ? current.rows.map(value => value.id === row.id ? row : value) : [...current.rows, row] });
          if (archived) { closeEditor("roster-add"); setNotice("archived"); }
          else if (selected === "new") setCreatedId(row.id);
        }} close={() => closeEditor(`dancer-open-${selected}`)} />}
      </div>
      {selected && selected !== "new" && !editor && <p>{t("Shell.notFound")}</p>}
      {!error && <Button variant="quiet" onClick={() => setAttempt(value => value + 1)}>{t("Roster.refresh")}</Button>}
    </>}
  </div>;
}
export default function DancerRoster() { const { studioId = "" } = useParams(); const { user } = useAuth(); return <Roster key={`${user?.id}:${studioId}`} studioId={studioId} />; }
