import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useParams, useSearchParams } from "react-router-dom";
import { CmsPayloadSchema, CmsIndexSchema, cmsReadiness, type CmsDocument, type CmsLocale, type CmsPreviewSchema, type CmsReceiptSchema, type CmsRevisionSchema, type ErrorReason } from "@dance/schemas";
import type { z } from "zod";
import { contentApi } from "../../api/content";
import { getEvents } from "../../api/events";
import { ApiError, toUiError } from "../../api/error";
import { errorMessages } from "../../i18n/feedback";
import { useTranslation } from "../../i18n/useTranslation";
import { contentTranslations, type ContentKey } from "../../i18n/contentTranslations";
import { isLocale, languageNames, SUPPORTED_LOCALES } from "../../i18n/locale";
import { Button, StatusBadge } from "../../components/ui/Foundation";
import { useUnsaved } from "../entries/useUnsaved";
import { ContentField, HandoffField } from "./ContentFields";
import { contentFields, fieldLabel, record, setField } from "./fieldDefinitions";
import { ContentPreview } from "./ContentPreview";
import { ContentFacts } from "./ContentFacts";
import "./content.css";
import { HomepageEditionControl } from "./HomepageEditionControl";

type Index = z.infer<typeof CmsIndexSchema>;
type Preview = { documentId: string; revisionId: string; result: z.infer<typeof CmsPreviewSchema> };
type Pending = { documentId: string; version: number; operationId: string; path: string; body: Record<string, unknown>; file?: File; conflict?: boolean };
type Confirmation = {
  path: string;
  body: Record<string, unknown>;
  text: string;
  publication?: { number?: number; id: string; locale: CmsLocale };
};
export default function ContentPage() {
  const { locale } = useTranslation(); const t = (key: ContentKey) => contentTranslations[key][locale]; const location = useLocation(); const { editionId } = useParams(); const [query, setQuery] = useSearchParams();
  const [index, setIndex] = useState<Index>(); const [base, setBase] = useState<CmsDocument>(); const [local, setLocal] = useState<unknown>();
  const [error, setError] = useState<ErrorReason>(); const [errors, setErrors] = useState<string[]>([]); const [busy, setBusy] = useState(false); const [pending, setPending] = useState<Pending>();
  const [compared, setCompared] = useState<CmsDocument>(); const [retryAllowed, setRetryAllowed] = useState(false); const [ack, setAck] = useState<z.infer<typeof CmsReceiptSchema>>();
  const [previewResult, setPreview] = useState<Preview>(); const [previewOpen, setPreviewOpen] = useState(false);
  const [history, setHistory] = useState<z.infer<typeof CmsRevisionSchema>[]>([]); const [historyOpen, setHistoryOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation>(); const [reviewed, setReviewed] = useState(false);
  const [file, setFile] = useState<File>(); const [name, setName] = useState(""); const [festivalSlug, setFestivalSlug] = useState(""); const [editionSlug, setEditionSlug] = useState("");
  const [festival, setFestival] = useState(""); const [copy, setCopy] = useState(""); const [copySections, setCopySections] = useState<string[]>([]);
  const [eventId, setEventId] = useState(""); const [migrationReviewed, setMigrationReviewed] = useState(false);
  const [events, setEvents] = useState<Awaited<ReturnType<typeof getEvents>>>();
  const errorRef = useRef<HTMLDivElement>(null); const confirmationRef = useRef<HTMLDivElement>(null); const trigger = useRef<HTMLElement | null>(null);
  const previewRef = useRef<HTMLElement>(null); const previewTrigger = useRef<HTMLElement | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const studio = location.pathname.endsWith("/studio");
  const selected = index?.documents.find(row => editionId ? row.editionId === editionId : row.kind === (studio ? "STUDIO_SITE" : "FESTIVAL_PORTAL"));
  const activeId = selected?.id; const dirty = base !== undefined && JSON.stringify(local) !== JSON.stringify(base.draft.payload);
  // Queued responses must stay bound to their document even during navigation commits.
  const requestedLocale = query.get("previewLocale");
  const previewLocale = isLocale(requestedLocale) ? requestedLocale : "et";
  const review = previewResult && previewResult.documentId === activeId && previewResult.result.content.requestedLocale === previewLocale
    ? previewResult : undefined;
  const preview = review?.result;
  const reviewNumber = review?.revisionId === base?.draft.id ? base?.draft.number : history.find(row => row.id === review?.revisionId)?.number;
  const documentScope = useRef({ active: true });
  // Invalidate document requests at commit, before passive effects run.
  useLayoutEffect(() => {
    const scope = { active: true }; documentScope.current = scope;
    trigger.current = null;
    previewTrigger.current = null;
    return () => { scope.active = false; };
  }, [activeId, location.pathname]);
  const fail = (failure: unknown) => setError(toUiError(failure).reason);
  const load = async () => { try { setError(undefined); setIndex(await contentApi.index()); } catch (failure) { fail(failure); } };
  useEffect(() => { let active = true; void contentApi.index().then(value => { if (active) setIndex(value); }).catch(failure => { if (active) setError(toUiError(failure).reason); }); return () => { active = false; }; }, []);
  const identity = activeId ?? location.pathname;
  const [editingIdentity, setEditingIdentity] = useState(identity);
  // Locale and same-document readbacks retain work.
  if (editingIdentity !== identity) {
    setEditingIdentity(identity);
    setBase(selected); setLocal(selected?.draft.payload); setEventId(selected?.facts?.eventId ?? ""); setHistory([]); setHistoryOpen(false); setPreview(undefined); setPreviewOpen(false); setErrors([]); setAck(undefined); setCompared(undefined); setPending(undefined);
    setConfirmation(undefined); setReviewed(false); setRetryAllowed(false); setMigrationReviewed(false); setFile(undefined);
    setBusy(false); setError(undefined);
  }
  useEffect(() => { if (error || errors.length) errorRef.current?.focus(); }, [error, errors]);
  useEffect(() => { if (confirmation) confirmationRef.current?.focus(); }, [confirmation]);
  useEffect(() => { if (preview && previewOpen) previewRef.current?.focus(); }, [preview, previewOpen]);
  useEffect(() => {
    if (!ack || pending || !trigger.current) return;
    const target = trigger.current;
    trigger.current = null;
    if (document.activeElement !== document.body && document.activeElement !== target) return;
    target.focus();
    if (document.activeElement !== target) statusRef.current?.focus();
  }, [ack, pending]);
  useUnsaved(dirty || !!pending, false, t(pending ? "leavePending" : "leave"));
  const execute = async (operation: Pending) => {
    const scope = documentScope.current;
    setBusy(true); setError(undefined); setAck(undefined);
    try {
      const result = operation.file ? await contentApi.upload(operation.documentId, operation.file, operation.operationId, operation.version) : await contentApi.command(operation.path, operation.body);
      const latest = await contentApi.index();
      if (!scope.active) return;
      setIndex(latest); const doc = latest.documents.find(row => row.id === activeId);
      setAck(result); setPending(undefined); setCompared(undefined); setRetryAllowed(false); setPreview(undefined); setConfirmation(undefined); setReviewed(false);
      if (doc) { setBase(doc); if (operation.path.endsWith("/revisions")) setLocal(doc.draft.payload); }
    } catch (failure) {
      if (!scope.active) return;
      fail(failure);
      setPreview(undefined); setConfirmation(undefined); setReviewed(false);
      if (failure instanceof ApiError && failure.issues.length) setErrors(failure.issues.map(issue => issue.path.filter((part, index) => !(index === 0 && part === "payload")).join(".")));
      if (failure instanceof ApiError && [0, 401, 409, 500, 502, 503].includes(failure.statusCode)) setPending({ ...operation, conflict: failure.statusCode === 409 }); else setPending(undefined);
    } finally { if (scope.active) setBusy(false); }
  };
  const command = (path: string, extras: Record<string, unknown> = {}, document = base, upload?: File) => {
    if (!document || pending || busy) return;
    const operationId = crypto.randomUUID(); const body = { operationId, expectedVersion: document.version, ...extras };
    const operation: Pending = { documentId: document.id, version: document.version, operationId, path, body, ...(upload && { file: upload }) }; setPending(operation); void execute(operation);
  };
  const reconcile = async () => {
    if (!pending) return;
    const scope = documentScope.current;
    setBusy(true); setError(undefined);
    try {
      let targetId = pending.documentId;
      if (pending.version === 0) {
        const listing = await contentApi.index(); const existing = listing.documents.find(row => row.kind === pending.body.kind);
        if (!existing) { if (scope.active) setRetryAllowed(true); return; } targetId = existing.id;
      }
      let result: z.infer<typeof CmsReceiptSchema> | undefined;
      try { result = await contentApi.receipt(targetId, pending.operationId); } catch (failure) { if (!(failure instanceof ApiError && failure.statusCode === 404)) throw failure; }
      let current: CmsDocument;
      try { current = await contentApi.detail(targetId); }
      catch (failure) { if (!result && pending.version === 0 && failure instanceof ApiError && failure.statusCode === 404) { if (scope.active) setRetryAllowed(true); return; } throw failure; }
      if (!scope.active) return;
      setCompared(current); setRetryAllowed(!result && !pending.conflict && current.version === pending.version); if (result) setAck(result);
    } catch (failure) { if (scope.active) fail(failure); } finally { if (scope.active) setBusy(false); }
  };
  const save = (target: HTMLButtonElement) => {
    if (!base) return;
    const parsed = CmsPayloadSchema.safeParse(local);
    if (!parsed.success) {
      setErrors(parsed.error.issues.map(issue => issue.path.join(".")));
      return;
    }
    setErrors([]);
    trigger.current = target;
    command(`documents/${base.id}/revisions`, { payload: parsed.data });
  };
  const showPreview = async (revision = base?.draft.id) => {
    if (!base || !revision || locked || dirty) return;
    const scope = documentScope.current;
    previewTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    trigger.current = null;
    setBusy(true); setError(undefined); setPreview(undefined); setConfirmation(undefined); setReviewed(false);
    try {
      const result = await contentApi.preview(base.id, revision, previewLocale);
      if (scope.active) {
        setPreview({ documentId: base.id, revisionId: revision, result });
        setPreviewOpen(true);
      }
    } catch (failure) { if (scope.active) fail(failure); }
    finally { if (scope.active) setBusy(false); }
  };
  const confirm = (path: string, body: Record<string, unknown>, text: string, publication?: Confirmation["publication"]) => {
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setConfirmation({ path, body, text, publication });
    setReviewed(false);
  };
  const localFields = record(local);
  const keys = base ? Object.keys(base.kind === "FESTIVAL_EDITION" ? { ...localFields, schedule: localFields.schedule } : localFields)
    .filter(key => key !== "kind" && (key in contentFields || key === "handoff")) : [];
  const section = keys.includes(query.get("section") ?? "") ? query.get("section")! : "title";
  const update = (key: string, value: unknown) => { trigger.current = null; setLocal((previous: unknown) => setField(previous, [key], value)); setPreview(undefined); setConfirmation(undefined); setReviewed(false); setAck(undefined); setErrors([]); };
  const parsed = CmsPayloadSchema.safeParse(local); const issues = preview?.issues ?? (parsed.success ? cmsReadiness(parsed.data) : []); const locked = busy || !!pending || !!base?.archived;
  const chooseSection = (key: string) => setQuery(previous => { previous.set("section", key); return previous; });
  const focusField = (path: string) => {
    chooseSection(path.split(".")[0] ?? "title");
    setTimeout(() => {
      const fieldId = path.replace(/^handoff\./, "handoff-").replace(/\.(sourceText|sourceLocale)$/, "-$1").replace(/\.translations\.(et|en|ru)$/, "-$1");
      const container = document.getElementById(`cms-${fieldId}`) ?? document.getElementById(`cms-${path.split(".")[0]}`);
      const target = container?.matches("input,select,textarea,button,a") ? container : container?.querySelector("input,select,textarea,button,a");
      if (target instanceof HTMLElement) { const details = target.closest("details"); if (details) details.open = true; target.focus(); }
    }, 0);
  };
  const loadHistory = async (before?: number) => {
    if (!base) return;
    const scope = documentScope.current;
    setBusy(true);
    setError(undefined);
    try {
      const rows = await contentApi.history(base.id, before);
      if (scope.active) setHistory(previous => before === undefined ? rows : [...previous, ...rows]);
    } catch (failure) { if (scope.active) fail(failure); }
    finally { if (scope.active) setBusy(false); }
  };
  const initialize = () => {
    if (pending || busy) return;
    const operationId = crypto.randomUUID(); const operation: Pending = { operationId, documentId: operationId, version: 0, path: "documents", body: { operationId, expectedVersion: 0, kind: studio ? "STUDIO_SITE" : "FESTIVAL_PORTAL" } };
    setPending(operation); void execute(operation);
  };
  const documentName = editionId ? base?.label ?? t("editions") : studio ? t("studio") : t("portal");
  const editionRows = index?.documents.filter(row => row.editionId) ?? [];
  const linkedField = !!base?.facts && ["startsOn", "endsOn", "location"].includes(section);
  const facts = preview ? preview.facts : base?.facts;
  const activeConfirmation = confirmation?.publication && confirmation.publication.locale !== previewLocale ? undefined : confirmation;
  const handlePublish = () => {
    if (!base || !review || dirty || locked || review.result.issues.length) return;
    confirm(`documents/${base.id}/publish`, {
      revisionId: review.revisionId, reviewed: true, policyDigest: review.result.policyDigest,
    }, t("publishConfirm"), { id: review.revisionId, number: reviewNumber, locale: previewLocale });
  };

  return <div className="cms-workbench">
    <header className="cms-mast">
      <nav aria-label={t("title")}>
        <NavLink to="/content/studio">{t("studio")}</NavLink>
        <NavLink to="/content/festivals" className={editionId ? "cms-parent-section" : undefined}>{t("festivals")}</NavLink>
        <Link to="/admin">{t("operations")}</Link>
      </nav>
      <h1>{documentName}</h1>
      {base && <dl className="cms-document-status">
        <div><dt>{t("savedDraft")}</dt><dd>#{base.draft.number}</dd></div>
        <div><dt>{t("published")}</dt><dd>{base.publishedRevisionId === base.draft.id ? `#${base.draft.number}` : base.publishedRevisionId ? t("publishedEarlier") : t("unpublished")}</dd></div>
        {base.archived && <div><dt><StatusBadge>{t("archived")}</StatusBadge></dt></div>}
      </dl>}
    </header>

    {(error || errors.length > 0) && <div className="cms-error-summary" ref={errorRef} tabIndex={-1} role="alert">
      <p>{error ? errorMessages[error][locale] : t("fieldInvalid")}</p>
      {errors.map((path, i) => <p key={i}><a href={`#cms-${path}`} onClick={event => { event.preventDefault(); focusField(path); }}>{fieldLabel(path.split(".")[0] ?? "title", locale)}. {t("fieldInvalid")}</a></p>)}
      {!index && <Button variant="secondary" onClick={() => void load()} disabled={busy}>{t("retry")}</Button>}
    </div>}
    {!index && !error && <div role="status" className="cms-loading"><p>{t("loading")}</p><div /><div /><div /></div>}
    {index && !selected && !editionId && <section className="cms-empty">
      <p>{t("empty")}</p>
      <Button disabled={busy || !!pending} onClick={initialize}>{t("add")} {studio ? t("studio") : t("festivals")}</Button>
    </section>}
    {index && editionId && !selected && <p role="status">{errorMessages.recordNotFound[locale]}</p>}

    {pending && pending.conflict !== undefined && <section className="cms-recovery" aria-label={t("reconcile")} aria-busy={busy}>
      <p>{t("uncertain")}</p>
      <div className="cms-actions">
        <Button disabled={busy} onClick={() => void reconcile()}>{t("reconcile")}</Button>
        <Button variant="secondary" disabled={busy || !retryAllowed} onClick={() => void execute(pending)}>{t("retrySame")}</Button>
      </div>
      {compared && <>
        <h2>{t("server")}</h2><p>{t("version")} {compared.version}</p>
        {base && section !== "handoff" && <fieldset disabled>
          <ContentField field={contentFields[section] ?? contentFields.title!} value={record(compared.draft.payload)[section]} path={`comparison.${section}`} locale={locale} root={compared.draft.payload} document={compared} festivals={index?.festivals ?? []} onChange={() => {}} />
        </fieldset>}
        {base && section === "handoff" && <fieldset disabled>
          <HandoffField id="cms-comparison-handoff" value={record(compared.draft.payload).handoff} locale={locale} onChange={() => {}} />
        </fieldset>}
        <div className="cms-actions">
          <Button variant="secondary" disabled={busy} onClick={() => {
            if (base) { setBase(compared); setLocal(compared.draft.payload); }
            else void load();
            setPending(undefined); setCompared(undefined); setRetryAllowed(false); setErrors([]);
          }}>{t("useServer")}</Button>
          {base && dirty && <Button variant="secondary" disabled={busy} onClick={() => {
            setBase(compared); setPending(undefined); setCompared(undefined); setRetryAllowed(false);
          }}>{t("keepLocal")}</Button>}
        </div>
      </>}
    </section>}

    {index && base?.kind === "FESTIVAL_PORTAL" && <section className="cms-index" aria-labelledby="cms-editions">
      <h2 id="cms-editions">{t("editions")}</h2>
      <HomepageEditionControl disabled={locked} />
      {editionRows.length > 0 ? <ul>
        {editionRows.map(row => <li className="cms-index-row" key={row.id}>
          <Link to={`/content/editions/${row.editionId}`}>{row.label}</Link>
          <StatusBadge tone={row.publishedRevisionId && !row.archived ? "success" : "neutral"}>
            {row.archived ? t("archived") : row.publishedRevisionId ? t("published") : t("unpublished")}
          </StatusBadge>
        </li>)}
      </ul> : <p>{t("empty")}</p>}
      {index.festivals.length > 0 && <details>
        <summary>{t("createEdition")}</summary>
        <fieldset disabled={locked}>
          <label htmlFor="cms-new-festival">{t("festivalId")}</label>
          <select id="cms-new-festival" value={festival} onChange={event => setFestival(event.target.value)}>
            <option value="">{t("none")}</option>
            {index.festivals.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}
          </select>
          <label htmlFor="cms-edition-slug">{t("slug")}</label>
          <input id="cms-edition-slug" value={editionSlug} onChange={event => setEditionSlug(event.target.value)} />
          <label htmlFor="cms-copy">{t("copy")}</label>
          <select id="cms-copy" value={copy} onChange={event => { setCopy(event.target.value); setCopySections([]); }}>
            <option value="">{t("none")}</option>
            {editionRows.map(row => <option key={row.id} value={row.id}>{row.label}</option>)}
          </select>
          {copy && <fieldset className="cms-copy-sections"><legend>{t("copySections")}</legend>
            <p className="cms-help">{t("copyHelp")}</p>
            {(["title", "introduction", "brand", "rules", "judges", "contact"] as const).map(key => <label key={key}>
              <input type="checkbox" checked={copySections.includes(key)} onChange={event => setCopySections(previous => event.target.checked ? [...previous, key] : previous.filter(row => row !== key))} />
              {fieldLabel(key, locale)}
            </label>)}
          </fieldset>}
          <Button variant="secondary" disabled={!festival || !editionSlug.trim()} onClick={() => command("editions", { festivalId: festival, slug: editionSlug, copyDocumentId: copy || null, sections: copySections })}>{t("createEdition")}</Button>
        </fieldset>
      </details>}
      <details>
        <summary>{t("createFestival")}</summary>
        <fieldset disabled={locked}>
          <label htmlFor="cms-new-name">{t("name")}</label><input id="cms-new-name" value={name} onChange={event => setName(event.target.value)} />
          <label htmlFor="cms-new-slug">{t("slug")}</label><input id="cms-new-slug" value={festivalSlug} onChange={event => setFestivalSlug(event.target.value)} />
          <Button variant="secondary" disabled={!name.trim() || !festivalSlug.trim()} onClick={() => command("festivals", { name, slug: festivalSlug })}>{t("createFestival")}</Button>
        </fieldset>
      </details>
    </section>}

    {index && base && <div className="cms-layout" key={base.id}>
      <div className="cms-editor">
        <section className="cms-edit-panel" aria-labelledby="cms-edit-title">
          <h2 id="cms-edit-title">{t("editDraft")}</h2>
          <label htmlFor="cms-section">{t("section")}</label>
          <select id="cms-section" value={section} onChange={event => chooseSection(event.target.value)}>
            {keys.map(key => <option key={key} value={key}>{fieldLabel(key, locale)}</option>)}
          </select>
          {linkedField && <p className="cms-help">{t("linkedFields")}</p>}
          <fieldset disabled={locked || linkedField} className="cms-form" key={section}>
            {section === "schedule" && <p className="cms-help">{t("scheduleHelp")}</p>}
            {section === "handoff" ? <HandoffField value={record(local).handoff} locale={locale} onChange={value => update("handoff", value)} />
              : <ContentField field={contentFields[section]!} value={record(local)[section]} path={section} locale={locale} root={local} document={base} festivals={index.festivals} errors={errors} onChange={value => update(section, value)} />}
          </fieldset>
          <div className="cms-edit-actions">
            <Button disabled={locked || !dirty} onClick={event => save(event.currentTarget)}>{t("save")}</Button>
            <div className="cms-draft-status" role="status" ref={statusRef} tabIndex={-1}>
              {busy ? t("pending") : dirty ? t("unsaved") : ack ? t("saved") : null}
              {ack && ack.version !== base.version && <p>{t("receiptOld")}</p>}
            </div>
          </div>
        </section>

        {review && previewOpen && <section className="cms-preview-result" ref={previewRef} tabIndex={-1} aria-label={t("preview")}>
          <header>
            <div>
              <h2>{t("preview")}</h2>
              <p>{t("reviewTarget")} {reviewNumber === undefined ? review.revisionId : `#${reviewNumber}`} <span lang={previewLocale}>{languageNames[previewLocale]}</span></p>
            </div>
            <Button variant="quiet" onClick={() => { setPreviewOpen(false); previewTrigger.current?.focus(); }}>{t("backToEditor")}</Button>
          </header>
          <ContentPreview content={review.result.content} locale={locale} />
          {facts && <ContentFacts facts={facts} locale={locale} />}
        </section>}
      </div>

      <aside className="cms-publication" aria-labelledby="cms-publication-title">
        <h2 id="cms-publication-title">{t("publication")}</h2>
        <p className="cms-help">{dirty ? t("saveFirst") : !preview ? t("previewFirst") : t("previewReady")}</p>
        <label htmlFor="cms-preview-locale">{t("previewLanguage")}</label>
        <select id="cms-preview-locale" value={previewLocale} disabled={busy} onChange={event => {
          setQuery(previous => { previous.set("previewLocale", event.target.value); return previous; });
          trigger.current = null; setPreview(undefined); setPreviewOpen(false); setConfirmation(undefined); setReviewed(false);
        }}>
          {SUPPORTED_LOCALES.map(lang => <option key={lang} value={lang} lang={lang}>{languageNames[lang]}</option>)}
        </select>
        <div className="cms-actions">
          <Button variant={!dirty && !preview ? "primary" : "secondary"} disabled={locked || dirty} onClick={() => void showPreview()}>{t("preview")}</Button>
        </div>
        {issues.length > 0 && <ul className="cms-readiness">
          {issues.map((issue, i) => <li key={i}><a href={`#cms-${issue.path}`} onClick={event => { event.preventDefault(); focusField(issue.path); }}>
            {fieldLabel(issue.path.split(".")[0]!, locale)}. {t(issue.reason === "asset" ? "assetIssue" : issue.reason === "review" ? "reviewIssue" : issue.reason === "internalDisabled" ? "internalDisabled" : "required")}
          </a></li>)}
        </ul>}
        <div className="cms-actions cms-publish-actions">
          <Button variant={preview ? "primary" : "secondary"} disabled={locked || dirty || !preview || preview.issues.length > 0 || !!activeConfirmation} onClick={handlePublish}>{t("publish")}</Button>
          {base.publishedRevisionId && <Button variant="quiet" disabled={locked} onClick={() => confirm(`documents/${base.id}/unpublish`, {}, t("impact"))}>{t("unpublish")}</Button>}
        </div>
        {activeConfirmation && <div ref={confirmationRef} tabIndex={-1} className="cms-confirm" role="region" aria-label={t("confirm")}>
          {activeConfirmation.publication && <>
            <h3>{t("publish")}</h3>
            <p>{documentName}</p>
            <p>{t("reviewTarget")} {activeConfirmation.publication.number === undefined ? activeConfirmation.publication.id : `#${activeConfirmation.publication.number}`} <span lang={activeConfirmation.publication.locale}>{languageNames[activeConfirmation.publication.locale]}</span></p>
            <p>{t("publishImpact")}</p>
            <details><summary>{t("currentRevision")}</summary><small>{activeConfirmation.publication.id}</small></details>
          </>}
          <label><input type="checkbox" checked={reviewed} onChange={event => setReviewed(event.target.checked)} />{activeConfirmation.text}</label>
          <div className="cms-actions">
            <Button disabled={!reviewed || busy || !!pending} onClick={() => command(activeConfirmation.path, activeConfirmation.body)}>{t("confirm")}</Button>
            <Button variant="quiet" onClick={() => {
              const target = trigger.current;
              trigger.current = null;
              setConfirmation(undefined);
              setReviewed(false);
              requestAnimationFrame(() => target?.focus());
            }} disabled={busy}>{t("cancel")}</Button>
          </div>
        </div>}
        <details className="cms-impact"><summary>{t("impactTitle")}</summary><p className="cms-help">{t("impact")}</p></details>
      </aside>

      <section className="cms-document-tools" aria-labelledby="cms-document-tools">
        <h2 id="cms-document-tools">{t("documentTools")}</h2>
        {facts && !(review && previewOpen) && <ContentFacts facts={facts} locale={locale} />}
        <details>
          <summary>{t("revisionDetails")}</summary>
          <dl className="cms-revision-details">
            <dt>{t("version")}</dt><dd>{base.version}</dd>
            <dt>{t("savedDraft")}</dt><dd>{base.draft.id}</dd>
            <dt>{t("published")}</dt><dd>{base.publishedRevisionId ?? t("unpublished")}</dd>
          </dl>
          {ack && <details><summary>{t("receiptIdentity")}</summary><small>{ack.operationId}</small><p>{t("version")} {ack.version}</p></details>}
        </details>
        <details open={historyOpen} onToggle={event => {
          const open = event.currentTarget.open;
          setHistoryOpen(open);
          if (open && !history.length && !busy && !pending) void loadHistory();
        }}>
          <summary>{t("history")}</summary>
          {busy && !history.length && <p role="status">{t("loading")}</p>}
          {!busy && !history.length && <Button variant="secondary" disabled={!!pending} onClick={() => void loadHistory()}>{t("retry")}</Button>}
          {history.map(row => <div className="cms-history-row" key={row.id}>
            <strong>#{row.number}</strong>
            <time dateTime={row.createdAt}>{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(new Date(row.createdAt))}</time>
            <Button variant="secondary" disabled={locked || dirty} onClick={() => void showPreview(row.id)}>{t("rollback")}</Button>
          </div>)}
          {history.length >= 20 && <Button variant="secondary" disabled={busy || !!pending} onClick={() => void loadHistory(history.at(-1)?.number)}>{t("older")}</Button>}
        </details>
        <details>
          <summary>{t("assets")}</summary>
          <fieldset disabled={locked}>
            <p className="cms-help" id="cms-upload-help">{t("uploadHelp")}</p>
            <label htmlFor="cms-upload">{t("upload")}</label>
            <input id="cms-upload" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="cms-upload-help" onChange={event => setFile(event.target.files?.[0])} />
            <Button variant="secondary" disabled={!file} onClick={() => command(`documents/${base.id}/assets`, {}, base, file)}>{t("upload")}</Button>
            {base.assets.map(asset => <div className="cms-asset-row" key={asset.id}>
              <p>{asset.width} × {asset.height} <StatusBadge>{t(asset.retired || asset.rights === "REVOKED" ? "rightsRevoked" : asset.rights === "APPROVED" ? "rightsApproved" : "rightsPending")}</StatusBadge></p>
              <small>{asset.id}</small>
              <div className="cms-actions">
                <Button variant="secondary" disabled={asset.retired || asset.rights !== "PENDING"} onClick={() => confirm(`documents/${base.id}/assets/${asset.id}/review`, { approved: true }, t("rightsConfirm"))}>{t("approve")}</Button>
                <Button variant="quiet" disabled={asset.retired || asset.rights === "REVOKED"} onClick={() => confirm(`documents/${base.id}/assets/${asset.id}/review`, { approved: false }, t("rightsConfirm"))}>{t("revoke")}</Button>
                <Button variant="quiet" disabled={asset.retired || asset.rights === "REVOKED"} onClick={() => confirm(`documents/${base.id}/assets/${asset.id}/retire`, {}, t("rightsConfirm"))}>{t("retire")}</Button>
              </div>
            </div>)}
          </fieldset>
        </details>
        {base.editionId && <>
          <details onToggle={event => { if (event.currentTarget.open && !events) void getEvents().then(setEvents).catch(fail); }}>
            <summary>{t("link")}</summary>
            <fieldset disabled={locked || !!base.publishedRevisionId}>
              <label htmlFor="cms-event">{t("competition")}</label>
              <select id="cms-event" value={eventId} onChange={event => setEventId(event.target.value)}>
                <option value="">{t("none")}</option>
                {events?.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}
              </select>
              <label><input type="checkbox" checked={migrationReviewed} onChange={event => setMigrationReviewed(event.target.checked)} />{t("migrationReviewed")}</label>
              <Button variant="secondary" disabled={!events} onClick={() => confirm(`editions/${base.editionId}/link`, { eventId: eventId || null, migrationReviewed }, t("migrationReviewed"))}>{t("link")}</Button>
            </fieldset>
          </details>
          <details>
            <summary>{t("archive")}</summary>
            <Button variant="secondary" disabled={locked || !!base.publishedRevisionId} onClick={() => confirm(`documents/${base.id}/archive`, {}, t("archiveConfirm"))}>{t("archive")}</Button>
          </details>
        </>}
      </section>
    </div>}
  </div>;
}
