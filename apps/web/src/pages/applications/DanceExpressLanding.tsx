import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import type { WorkspaceLanding, WorkspaceLandingRole } from "@dance/schemas";
import { getWorkspaceLanding } from "../../api/events";
import { toUiError, type UiError } from "../../api/error";
import { useAuth } from "../../auth/useAuth";
import { roleAccess } from "../../auth/access";
import { Button, EmptyState, ErrorSummary, LoadingState } from "../../components/ui/Foundation";
import { useTranslation } from "../../i18n/useTranslation";
import CurrentStudioTask from "./CurrentStudioTask";

export default function DanceExpressLanding({ role }: { role: WorkspaceLandingRole }) {
  const { user } = useAuth();
  if (!user) return null;
  if (role !== "studio" && user.isAdmin && !roleAccess(user).hasAssignment(role)) return <Navigate to="/admin" replace />;
  return <SelectedLanding key={`${user.id}:${role}`} role={role} userId={user.id} admin={user.isAdmin} />;
}

function SelectedLanding({ role, userId, admin }: { role: WorkspaceLandingRole; userId: string; admin: boolean }) {
  const { t } = useTranslation();
  const heading = useRef<HTMLHeadingElement>(null);
  const [landing, setLanding] = useState<WorkspaceLanding | null>(null);
  const [error, setError] = useState<UiError | null>(null);
  const [attempt, setAttempt] = useState(0);
  function retry() {
    heading.current?.focus();
    setLanding(null);
    setError(null);
    setAttempt(value => value + 1);
  }

  useEffect(() => {
    let active = true;
    void getWorkspaceLanding(role).then(result => { if (active) setLanding(result); })
      .catch((cause: unknown) => { if (active) setError(toUiError(cause)); });
    return () => { active = false; };
  }, [role, attempt]);

  if (landing?.kind === "judge") return <Navigate to={`/judge/events/${encodeURIComponent(landing.eventId)}/score`} replace />;
  if (landing?.kind === "moderator") return <Navigate to={`/moderator/events/${encodeURIComponent(landing.eventId)}/live?session=${encodeURIComponent(landing.sessionId)}`} replace />;
  return <div className="event-workbench application-owned">
    <header className="event-masthead application-page-heading">
      <h1 ref={heading} tabIndex={-1}>{t(role === "judge" ? "Judge.title" : role === "moderator" ? "Moderator.title" : "DanceExpress.title")}</h1>
      {role === "studio" && <Link to="/applications">{t("Application.title")}</Link>}
      {role !== "studio" && <Link to={`/${role}/assignments`}>{t("DanceExpress.assignments")}</Link>}
    </header>
    <ErrorSummary error={error} focusOnError="preserve-user-focus" title={t("DanceExpress.taskLoadError")} />
    {error && <Button variant="secondary" onClick={retry}>{t("Shell.retry")}</Button>}
    {!landing && !error && <LoadingState label={t("Access.loading")} />}
    {landing?.kind === "noEdition" && <EmptyState title={t("DanceExpress.noCurrentEdition")} description={t("DanceExpress.checkLater")} />}
    {landing?.kind === "noAssignment" && <EmptyState title={t("DanceExpress.noAssignment")} description={t(role === "judge" ? "Judge.contact" : "Moderator.contact")} />}
    {landing?.kind === "studio" && <CurrentStudioTask key={landing.eventId} edition={landing} userId={userId} admin={admin} retry={retry} />}
  </div>;
}
