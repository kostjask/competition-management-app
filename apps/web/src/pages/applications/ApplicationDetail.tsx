import { Link } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ApplicationReview, Event, Studio, StudioRegistration, StudioReview, UpdateStudioRegistrationInput } from "@dance/schemas";
import { getStudio, getApplicationReview, getStudioReview, getStudios, updateStudioApproval, updateStudioRegistration, cancelStudioRegistration, createStudio } from "../../api/studios";
import { getEvent } from "../../api/events";
import { toUiError, type UiError } from "../../api/error";
import { Button, Alert, ErrorSummary } from "../../components/ui/Foundation";
import { useTranslation } from "../../i18n/useTranslation";
import { useAuth } from "../../auth/useAuth";
import { eventDate } from "../../features/events/setup";
import { studioDisplayLabel, type StudioIdentity } from "../../features/studios/labels";
import { Confirmation } from "./Confirmation";
import { DecisionForm } from "./DecisionForm";
import { ApplicationHistory } from "./ApplicationHistory";
import { StudioEditor } from "./StudioEditor";
import { EstimatesEditor } from "./EstimatesEditor";
import { ApprovalStates } from "./ApprovalStates";
import { applicationOpen, reviewOpen, statusKey, reasonKey } from "./policy";

type Snapshot = { studio: Studio; row: StudioRegistration; review: ApplicationReview; studioReview: StudioReview; event: Event };
type Command = { execute: () => Promise<unknown>; target: string; effect: string };
export function ApplicationDetail({ event, row, studios, admin, priority = "ORGANIZATION", onChanged }: {
  event: Event; row: StudioRegistration; studios: readonly StudioIdentity[]; admin: boolean; priority?: "ORGANIZATION" | "EVENT"; onChanged: () => void;
}) {
  const { t, locale } = useTranslation(); const { user } = useAuth();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (admin) heading.current?.focus(); }, [admin]);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [error, setError] = useState<UiError | null>(null);
  const [busy, setBusy] = useState(false); const [saved, setSaved] = useState(false);
  const [command, setCommand] = useState<Command | null>(null); const [confirmation, setConfirmation] = useState<Command | null>(null);
  const [comparison, setComparison] = useState<Snapshot | null>(null); const [readbackFailed, setReadbackFailed] = useState(false);
  const comparisonHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (comparison) comparisonHeading.current?.focus(); }, [comparison]);
  const receipt = useRef<HTMLDivElement>(null);
  const focusReceipt = useRef(false);
  useEffect(() => {
    if (!busy && saved && !readbackFailed && focusReceipt.current) {
      focusReceipt.current = false;
      receipt.current?.focus();
    }
  }, [busy, saved, readbackFailed]);
  const [now, setNow] = useState(Date.now);
  const [editorVersion, setEditorVersion] = useState(0);
  const [decisionVersion, setDecisionVersion] = useState(0);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const read = useCallback(async (): Promise<Snapshot> => {
    const [studio, rows, review, studioReview, currentEvent] = await Promise.all([
      getStudio(row.studioId), getStudios(event.id), getApplicationReview(event.id, row.studioId), getStudioReview(row.studioId), getEvent(event.id),
    ]);
    const current = rows.find(value => value.studioId === studio.id && value.eventId === event.id);
    if (!current) throw new Error("Application unavailable");
    return { studio, row: current, review, studioReview, event: currentEvent };
  }, [event.id, row.studioId]);
  useEffect(() => { let active = true; void read().then(value => { if (active) setSnapshot(value); }).catch((err: unknown) => { if (active) setError(toUiError(err)); }); return () => { active = false; }; }, [read]);
  const install = (value: Snapshot, replaceDecisions = false) => {
    setSnapshot(value); setComparison(null); setCommand(null); setError(null); setReadbackFailed(false); setEditorVersion(version => version + 1);
    if (replaceDecisions) setDecisionVersion(version => version + 1);
    onChanged();
  };
  const execute = async (value: Command) => {
    focusReceipt.current = !confirmation;
    setBusy(true); setSaved(false); setError(null); setCommand(value);
    try {
      await value.execute(); setSaved(true); setCommand(null);
      try { install(await read()); } catch (err: unknown) { setReadbackFailed(true); setError(toUiError(err)); }
    } catch (err: unknown) { setError(toUiError(err)); setConfirmation(null); }
    finally { setConfirmation(null); setBusy(false); }
  };
  const compare = async () => { setBusy(true); setError(null); try { const value = await read(); if (!snapshot || readbackFailed) install(value); else setComparison(value); } catch (err: unknown) { setError(toUiError(err)); } finally { setBusy(false); } };
  const current = snapshot?.row ?? row; const currentEvent = snapshot?.event ?? event;
  const open = applicationOpen(currentEvent, now); const reviewAllowed = reviewOpen(currentEvent);
  const canCorrectProfile = current.studio.approvalStatus !== "APPROVED" && ["PENDING", "APPROVED"].includes(current.status);
  const hasStudioPermission = !!user?.permissions.some(value => value.keys.includes("studio.manage")
    && (value.eventId === null || (value.eventId === event.id && current.status === "APPROVED")));
  const canEditProfile = admin || (open && (canCorrectProfile || hasStudioPermission));
  const canEditContact = canEditProfile || (open && current.status === "PENDING");
  const approved = current.status === "APPROVED" && current.studio.approvalStatus === "APPROVED";
  const mayReapply = open && (current.status === "CANCELLED" || current.status === "REJECTED");
  const needsCorrection = current.studio.approvalStatus === "REJECTED" && current.studio.approvalReason === "INCOMPLETE_DETAILS" && canEditProfile && !mayReapply;
  const canPrepareMusic = current.status === "PENDING" || current.status === "APPROVED";
  const organizerContact = currentEvent.organizerEmail ? `mailto:${currentEvent.organizerEmail}` : currentEvent.organizerPhone ? `tel:${currentEvent.organizerPhone}` : undefined;
  const deadline = currentEvent.registrationDeadline;
  const axes = priority === "ORGANIZATION" ? ["ORGANIZATION", "EVENT"] as const : ["EVENT", "ORGANIZATION"] as const;
  // Keep the other decision's draft when its server values stay the same.
  const decisionKeys = {
    ORGANIZATION: JSON.stringify([decisionVersion, current.studio.approvalStatus, current.studio.approvalReason]),
    EVENT: JSON.stringify([decisionVersion, current.status, current.decisionReason, current.canEditDuringReview]),
  };
  const entries = `/events/${event.id}/studios/${current.studioId}/performances`;
  const music = `/events/${event.id}/studios/${current.studioId}/music`;
  const disabled = busy || !!command || readbackFailed;
  const savedTone = readbackFailed ? "warning" : "success";
  const studioLabel = studioDisplayLabel(current.studio, studios);
  const decision = (axis: "ORGANIZATION" | "EVENT", body: UpdateStudioRegistrationInput) => {
    const organization = { operationId: crypto.randomUUID(), expectedRevision: body.studioRevision, status: body.status, reason: body.reason };
    setConfirmation({
      target: `${t(axis === "ORGANIZATION" ? "Application.organization" : "Application.event")}: ${studioLabel} (${t(statusKey[body.status])})`, effect: t("Application.decisionEffect"),
      execute: () => axis === "ORGANIZATION" ? updateStudioApproval(current.studioId, organization) : updateStudioRegistration(event.id, current.studioId, body),
    });
  };
  const checkServer = <Button variant="quiet" disabled={busy} onClick={() => { void compare(); }}>{t("Application.compare")}</Button>;
  const showRecovery = !!(error || command || comparison);
  const applicantMessage = approved ? "Application.accepted" : mayReapply ? "Application.reapplyNext" : needsCorrection ? "Application.correctNext" :
    current.nextActor === "NONE" ? "Application.noNext" : current.nextActor === "ORGANIZER" ? "Registration.organizerNext" : "Application.helpNext";
  return <article aria-busy={busy}>
    <header className="application-detail-heading">
      <h2 ref={heading} tabIndex={-1}>{studioLabel}</h2>
      <ApprovalStates organization={current.studio} event={current} showReasons />
      {admin && <p className="ui-help">{t("Application.independent")}</p>}
    </header>
    <ErrorSummary error={error} title={t("Feedback.validation")} />
    {saved && <div className="application-receipt" ref={receipt} tabIndex={-1}><Alert tone={savedTone}>{t(readbackFailed ? "Application.readbackFailed" : "Application.saved")}</Alert></div>}
    {command && <Alert tone="warning"><p>{t("Application.uncertain")}</p><Button variant="secondary" pending={busy} onClick={() => { void execute(command); }}>{t("Setup.retrySame")}</Button></Alert>}
    {showRecovery && <div className="application-actions">{checkServer}</div>}
    {comparison && <section className="application-compare"><h3 ref={comparisonHeading} tabIndex={-1}>{t("Setup.serverCopy")}</h3><p>{studioDisplayLabel(comparison.studio, studios)}</p>
      <p>{t("Application.organization")}: {t(statusKey[comparison.row.studio.approvalStatus])}</p>
      {comparison.row.studio.approvalReason && <p>{t(reasonKey[comparison.row.studio.approvalReason])}</p>}
      <p>{t("Application.event")}: {t(statusKey[comparison.row.status])}</p>
      {comparison.row.decisionReason && <p>{t(reasonKey[comparison.row.decisionReason])}</p>}
      <p>{t("Application.revision")}: {comparison.row.revision}</p>
      <h4>{t("Application.estimates")}</h4>
      {comparison.review.estimates[0] ? <dl className="estimate-ledger">{comparison.review.estimates[0].counts.map(count => <div key={count.date}><dt>{count.date}</dt><dd>{count.count}</dd></div>)}</dl> : <p>{t("Application.noEstimates")}</p>}
      <dl className="setup-grid">
        <div><dt>{t("Flow.country")}</dt><dd>{comparison.studio.country || "—"}</dd></div>
        <div><dt>{t("Flow.city")}</dt><dd>{comparison.studio.city || "—"}</dd></div>
        <div><dt>{t("Flow.directorName")}</dt><dd>{comparison.studio.directorName || "—"}</dd></div>
        <div><dt>{t("Flow.directorPhone")}</dt><dd>{comparison.studio.directorPhone || "—"}</dd></div>
      </dl>
      {comparison.studio.representatives.map(rep => <p key={rep.id}>{rep.name}: {rep.email}</p>)}
      <p>{t("Application.refreshEffect")}</p><Button variant="secondary" onClick={() => install(comparison, true)}>{t("Application.replace")}</Button>
    </section>}
    {!snapshot && !error && <div className="application-skeleton" role="status">{t("Access.loading")}</div>}
    {snapshot && <>
      {admin ? <div className="application-decisions">
        {axes.map(axis => <DecisionForm key={`${axis}-${decisionKeys[axis]}`} row={current} axis={axis} primary={axis === priority} disabled={disabled}
          locked={axis === "EVENT" && (!reviewAllowed || ["CANCELLED", "LOCKED"].includes(current.status))}
          submit={body => decision(axis, body)} />)}
      </div> : <div className="application-next">
        <p>{t(applicantMessage)}</p>
        {!approved && <p className="ui-help">{t("Application.independent")}</p>}
        {!open && <p className="ui-help">{t("Setup.windowClosed")}</p>}
        {open && deadline && <p className="ui-help">{t("Setup.cutoff")}{" · "}<time dateTime={deadline}>{eventDate(deadline, locale, currentEvent.timeZone)}</time></p>}
        <div className="application-actions">
          {mayReapply && <Button disabled={disabled} onClick={() => { void execute({ target: t("Application.reapply"), effect: "", execute: () => createStudio(event.id, { studioId: current.studioId, revision: current.revision }) }); }}>{t("Application.reapply")}</Button>}
          {needsCorrection && <a className="ui-button ui-button-primary" href="#studio-details">{t("Application.editProfile")}</a>}
          {approved && <Link className="ui-button ui-button-primary" to={entries}>{t("Roster.entries")}</Link>}
        </div>
        {!approved && organizerContact && <p className="ui-help">{t("Registration.contactOrganizer")}{" · "}<a href={organizerContact}>{currentEvent.organizerEmail || currentEvent.organizerPhone}</a></p>}
      </div>}
      {(admin || approved || canPrepareMusic) && <nav className="application-entry-links" aria-label={t("Roster.entries")}>
        {(admin || approved) && <Link to={`/events/${event.id}/studios/${current.studioId}/dancers`}>{t("Roster.title")}</Link>}
        {admin && <Link to={entries}>{t("Roster.entries")}</Link>}
        {canPrepareMusic && <Link to={music}>{t("Music.prepare")}</Link>}
        {(admin || approved) && <Link to={`${entries}?entry=review`}>{t("Entry.review")}</Link>}
      </nav>}
      <EstimatesEditor key={`estimates-${snapshot.row.revision}-${editorVersion}`} event={currentEvent} row={current} history={snapshot.review.estimates} admin={admin}
        disabled={disabled} editable={["PENDING", "APPROVED"].includes(current.status) && (admin ? reviewAllowed : open)}
        save={value => { void execute({ target: t("Application.saveEstimates"), effect: "", execute: value }); }} />
      <StudioEditor key={`${snapshot.studio.revision}-${editorVersion}`} studio={snapshot.studio} disabled={disabled} editable={canEditProfile} contactEditable={canEditContact}
        save={value => { void execute({ target: t("Flow.save"), effect: "", execute: value }); }} />
      <ApplicationHistory value={snapshot.review} studioReview={snapshot.studioReview} admin={admin} eventId={event.id} studioId={current.studioId}
        onApplicationChanged={review => setSnapshot(value => value ? { ...value, review } : value)}
        onStudioChanged={studioReview => setSnapshot(value => value ? { ...value, studioReview } : value)} />
      <div className="application-actions">
        {!showRecovery && checkServer}
        {!admin && current.status === "PENDING" && reviewAllowed && <Button variant="quiet" disabled={disabled} onClick={() => setConfirmation({ target: `${t("Application.cancel")}: ${studioLabel}`, effect: t("Application.cancelEffect"), execute: () => cancelStudioRegistration(event.id, current.studioId, current.revision) })}>{t("Application.cancel")}</Button>}
      </div>
    </>}
    {confirmation && <Confirmation target={confirmation.target} effect={confirmation.effect} busy={busy} fallbackFocus={heading} onCancel={() => setConfirmation(null)} onConfirm={() => { void execute(confirmation); }} />}
  </article>;
}
