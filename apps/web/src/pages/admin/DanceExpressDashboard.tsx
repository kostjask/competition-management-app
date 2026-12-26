import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import type { Event, WorkspaceEdition } from "@dance/schemas";
import { contentApi } from "../../api/content";
import { getEvent } from "../../api/events";
import { toUiError, type UiError } from "../../api/error";
import { Alert, Button, EmptyState, ErrorSummary, Field, LoadingState } from "../../components/ui/Foundation";
import { useTranslation } from "../../i18n/useTranslation";
import { OrganizerEventSummary } from "./AdminDashboard";
import "./dance-express-dashboard.css";

function SelectedEvent({ eventId, onRetry }: { eventId: string; onRetry: () => void }) {
  const { t } = useTranslation();
  const [event, setEvent] = useState<Event | null>(null);
  const [error, setError] = useState<UiError | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void getEvent(eventId).then(result => { if (active) setEvent(result); })
      .catch((cause: unknown) => { if (active) setError(toUiError(cause)); });
    return () => { active = false; };
  }, [eventId, attempt]);

  if (error) return <>
    <ErrorSummary error={error} focusOnError={false} title={t("Events.loadError")} />
    <Button onClick={() => { onRetry(); setError(null); setAttempt(value => value + 1); }} variant="secondary">{t("Shell.retry")}</Button>
  </>;
  if (!event) return <LoadingState label={t("Access.loading")} />;
  return <section className="event-row dance-express-current"><OrganizerEventSummary event={event} prominent /></section>;
}

export default function DanceExpressDashboard() {
  const { t } = useTranslation();
  const heading = useRef<HTMLHeadingElement>(null);
  const [workspace, setWorkspace] = useState<WorkspaceEdition | null>(null);
  const [choice, setChoice] = useState("");
  const [error, setError] = useState<UiError | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let active = true;
    void contentApi.workspaceEdition().then(result => {
      if (!active) return;
      setWorkspace(result);
      setChoice(result.selectedEditionId ?? "");
    }).catch((cause: unknown) => { if (active) setError(toUiError(cause)); });
    return () => { active = false; };
  }, [attempt]);

  const current = workspace?.editions.find(edition => edition.id === workspace.selectedEditionId);
  const choiceChanged = choice !== (current?.id ?? "");
  const editorOpen = editing || !current;

  function focusHeading() {
    heading.current?.focus();
  }

  function refresh() {
    focusHeading();
    setError(null);
    setSaved(false);
    setWorkspace(null);
    setAttempt(value => value + 1);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!workspace || !choiceChanged || saving || error) return;
    const option = workspace.editions.find(edition => edition.id === choice);
    if (choice && !option) return;
    setSaving(true);
    setSaved(false);
    setEditing(true);
    try {
      const result = await contentApi.selectWorkspaceEdition({
        expectedRevision: workspace.revision,
        selection: option ? { editionId: option.id, eventId: option.eventId } : null,
      });
      setWorkspace(result);
      setChoice(result.selectedEditionId ?? "");
      setSaved(true);
    } catch (cause) {
      setError(toUiError(cause));
    } finally {
      setSaving(false);
    }
  }

  return <div className="event-workbench organizer-dashboard dance-express-dashboard">
    <header className="organizer-dashboard-heading">
      <h1 ref={heading} tabIndex={-1}>{t("DanceExpress.title")}</h1>
      <Link to="/content/festivals">{t("DanceExpress.manageEditions")}</Link>
    </header>
    {!workspace && !error && <LoadingState label={t("Access.loading")} />}
    {error && <div>
      <ErrorSummary error={error} focusOnError={!!workspace} title={t(workspace ? "DanceExpress.saveError" : "DanceExpress.loadError")} />
      <Button variant="secondary" onClick={refresh}>{t("DanceExpress.refresh")}</Button>
    </div>}
    {workspace && <>
      {current ? <SelectedEvent key={current.eventId} eventId={current.eventId} onRetry={focusHeading} /> :
        <EmptyState title={t("DanceExpress.noEdition")} description={t(workspace.editions.length ? "DanceExpress.chooseEdition" : "DanceExpress.linkEdition")} />}
      {workspace.editions.length > 0 && <section className="dance-express-selection">
        {current && <Button variant="quiet" aria-expanded={editorOpen} aria-controls="dance-express-edition-form"
          disabled={saving} onClick={() => { setEditing(value => !value); setChoice(current.id); setSaved(false); }}>
          {t(editorOpen ? "DanceExpress.closeSelection" : "DanceExpress.changeEdition")}
        </Button>}
        <form id="dance-express-edition-form" hidden={!editorOpen} onSubmit={save}>
          <Field id="dance-express-edition" label={t("DanceExpress.workspaceEdition")} hint={t("DanceExpress.workspaceEditionHelp")}>
            {field => <select {...field} className="ui-input" value={choice} disabled={saving || !!error}
              onChange={event => { setChoice(event.target.value); setSaved(false); }}>
              <option value="">{t("DanceExpress.noEdition")}</option>
              {workspace.editions.map(edition => <option key={edition.id} value={edition.id}>{edition.eventName} ({edition.slug})</option>)}
            </select>}
          </Field>
          <Button type="submit" variant="secondary" pending={saving} disabled={!choiceChanged || !!error}>{t("DanceExpress.saveEdition")}</Button>
          {saved && <Alert tone="success">{t("DanceExpress.editionSaved")}</Alert>}
        </form>
      </section>}
      <Link className="dance-express-event-records" to="/admin/events">{t("DanceExpress.eventRecords")}</Link>
    </>}
  </div>;
}
