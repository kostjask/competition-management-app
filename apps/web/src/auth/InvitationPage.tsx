import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AcceptInvitationSchema, routerReturnPath, type InvitationPreview } from "@dance/schemas";
import { acceptInvitation, getInvitation } from "../api/invitations";
import { ApiError, toUiError, type UiError } from "../api/error";
import { Alert, Button, ErrorSummary, LoadingState, StatusBadge } from "../components/ui/Foundation";
import { useTranslation } from "../i18n/useTranslation";
import { formatInstant } from "../i18n/format";
import { AccountField } from "./AccountField";
import { identityLinkToken } from "./linkToken";
import { LoginForm } from "./LoginForm";
import { roleLabel } from "./roleLabel";
import { useAuth } from "./useAuth";
import { roleAccess } from "./access";
import "./invitation.css";

const terminalKeys = {
  ACCEPTED: "Flow.acceptedStatus",
  REVOKED: "Flow.revoked",
  SUPERSEDED: "Flow.superseded",
  EXPIRED: "Flow.expired",
} as const;

export function InvitationPage() {
  const [params] = useSearchParams();
  const [token] = useState(() => identityLinkToken() ?? params.get("token"));
  const { user, initializing, loading, error: sessionError, sessionExpired, refreshUser } = useAuth();
  const { t, locale } = useTranslation();
  const [preview, setPreview] = useState<InvitationPreview | null>(null);
  const [checking, setChecking] = useState(!!token);
  const [attempt, setAttempt] = useState(0);
  const [unavailable, setUnavailable] = useState(false);
  const [previewError, setPreviewError] = useState<UiError | null>(null);
  const [acceptError, setAcceptError] = useState<UiError | null>(null);
  const [profileError, setProfileError] = useState<UiError | null>(null);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [switching, setSwitching] = useState(false);
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const pending = useRef(false);
  const acceptButton = useRef<HTMLButtonElement>(null);
  const focusAfterSwitch = useRef(false);

  useEffect(() => {
    if (token) window.history.replaceState(window.history.state, "", window.location.pathname);
  }, [token]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    void getInvitation(token).then(value => {
      if (active) setPreview(value);
    }).catch((error: unknown) => {
      if (!active) return;
      if (error instanceof ApiError && error.statusCode === 404) setUnavailable(true);
      else setPreviewError(toUiError(error));
    }).finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [token, attempt]);

  const reload = () => {
    setChecking(true);
    setAcceptError(null);
    setPreviewError(null);
    setAttempt(value => value + 1);
  };

  const intended = !!user && user.email === preview?.email && !sessionExpired;
  const wrongAccount = !!user && user.email !== preview?.email;
  const mustRecheck = acceptError !== null && acceptError.issues.length === 0;
  useEffect(() => {
    if (!intended || loading || !focusAfterSwitch.current) return;
    focusAfterSwitch.current = false;
    acceptButton.current?.focus();
  }, [intended, loading]);

  const checkProfile = async () => {
    setProfileError(null);
    try {
      await refreshUser();
      setProfileReady(true);
    } catch (error: unknown) {
      setProfileError(toUiError(error));
    }
  };

  const accept = async () => {
    if (!token || preview?.status !== "PENDING" || checking || mustRecheck || pending.current || loading) return;
    if (!intended && (user || preview.accountExists || sessionError)) return;
    const parsed = AcceptInvitationSchema.safeParse(intended ? { token } : { token, name, password });
    if (!parsed.success) {
      setAcceptError(toUiError(parsed.error));
      return;
    }
    pending.current = true;
    setBusy(true);
    setAcceptError(null);
    try {
      await acceptInvitation(parsed.data);
      setAccepted(true);
      setPassword("");
      await checkProfile();
    } catch (error: unknown) {
      setAcceptError(toUiError(error));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };

  const eventId = preview?.event?.id;
  const assignedRole = (profileReady || preview?.status === "ACCEPTED") && intended && eventId && preview &&
    (preview.roleKey === "judge" || preview.roleKey === "moderator") &&
    roleAccess(user).hasAssignment(preview.roleKey, eventId) ? preview.roleKey : null;
  const destination = assignedRole === "judge" ? `/judge/events/${eventId}/score` : `/moderator/events/${eventId}/live`;
  const openAssignment = assignedRole && <Link className="ui-button ui-button-primary" to={routerReturnPath(destination)}>
    {t(assignedRole === "judge" ? "Flow.openJudging" : "Flow.openModeration")}
  </Link>;

  return <section className="workspace-sheet workspace-auth-flow invitation-sheet">
    <h1>{t("Flow.invitation")}</h1>
    {!token && <Alert tone="warning">{t("Flow.missingLink")}</Alert>}
    {unavailable && <Alert tone="warning">{t("Flow.terminal")}</Alert>}
    {preview && !unavailable && <dl className="invitation-facts">
      <div><dt>{t("Shell.email")}</dt><dd>{preview.email}</dd></div>
      {preview.event && <div><dt>{t("Flow.event")}</dt><dd>{preview.event.name}</dd></div>}
      <div><dt>{t("Flow.role")}</dt><dd>{roleLabel(preview.roleKey, preview.roleKey, locale)}</dd></div>
      {!accepted && <div><dt>{t("Flow.invitationExpiry")}</dt><dd><time dateTime={preview.expiresAt}>{formatInstant(preview.expiresAt, locale, "long", "short")}</time></dd></div>}
    </dl>}
    {accepted ? <div className="invitation-next">
      <Alert tone="success">{t("Flow.accepted")}</Alert>
      <ErrorSummary error={profileError} title={t("Flow.invitationProfileError")} />
      {profileError && <Button variant="secondary" disabled={loading || busy} onClick={() => { void checkProfile(); }}>{t("Flow.refreshInvitationAccount")}</Button>}
      {openAssignment}
      {profileReady && !assignedRole && <Link className="ui-button ui-button-secondary" to="/">{t("Shell.home")}</Link>}
    </div> : <>
      {checking && <LoadingState label={t("Flow.checkingInvitation")} />}
      <ErrorSummary error={previewError} title={t("Flow.invitationReadError")} />
      <ErrorSummary error={acceptError} title={t("Flow.invitationAcceptError")} fields={{ name: "invite-name", password: "invite-password" }} />
      {!checking && !unavailable && (previewError || mustRecheck) &&
        <Button variant="secondary" onClick={reload}>{t("Flow.refreshInvitation")}</Button>}
      {preview && !unavailable && (preview.status !== "PENDING" ? <div className="invitation-next">
        <StatusBadge>{t(terminalKeys[preview.status])}</StatusBadge>
        <Alert tone={preview.status === "ACCEPTED" ? "info" : "warning"}>{t(preview.status === "ACCEPTED"
          ? assignedRole ? "Flow.invitationAcceptedWithAccess" : "Flow.invitationAlreadyAccepted"
          : "Flow.terminal")}</Alert>
        {openAssignment}
      </div> : !previewError && !mustRecheck && <div className="invitation-next">
        {initializing ? <LoadingState label={t("Access.loading")} /> : intended ? <>
          <p>{t("Flow.acceptAccess")}</p>
          <button ref={acceptButton} type="button" className="ui-button ui-button-primary" disabled={busy || checking || loading}
            aria-busy={busy || undefined} onClick={() => { void accept(); }}>{t("Flow.invitation")}</button>
        </> : wrongAccount && !preview.accountExists ? <>
          <Alert tone="warning">{t("Flow.invitationNewWrongAccount", { email: user.email })}</Alert>
          <p>{t("Flow.invitationPrivateWindow")}</p>
        </> : preview.accountExists || user ? <>
          {wrongAccount ? <Alert tone="warning">{t("Flow.wrongAccount", { email: user.email })}</Alert> : <p>{t("Flow.existing")}</p>}
          {wrongAccount && <Button variant={switching ? "quiet" : "primary"} aria-expanded={switching} aria-controls="invitation-sign-in"
            disabled={loading} onClick={() => {
              focusAfterSwitch.current = !switching;
              setSwitching(!switching);
            }}>{t("Flow.switchInvitationAccount")}</Button>}
          <div className="invitation-sign-in" id="invitation-sign-in" hidden={wrongAccount && !switching}>
            {(!wrongAccount || switching) && <>
              <LoginForm lockedEmail={preview.email} switchAccount={switching} recoveryLink="/auth/forgot-password" />
              <Link className="invitation-help-link" to="/auth/resend-verification">{t("Flow.resend")}</Link>
            </>}
          </div>
        </> : sessionError ? <>
          <ErrorSummary error={sessionError} title={t("Flow.invitationProfileError")} />
          <Button variant="secondary" disabled={loading} onClick={() => { void refreshUser().catch(() => {}); }}>{t("Flow.refreshInvitationAccount")}</Button>
        </> : <form noValidate onSubmit={event => { event.preventDefault(); void accept(); }}>
          <h2>{t("Flow.invitationSetup")}</h2>
          <p>{t("Flow.newAccount")}</p>
          <AccountField id="invite-name" path="name" label={t("Shell.name")} value={name} onChange={setName} error={acceptError} autoComplete="name" />
          <AccountField id="invite-password" path="password" label={t("Shell.password")} value={password} onChange={setPassword} error={acceptError} type="password" autoComplete="new-password" />
          <Button type="submit" pending={busy} disabled={checking || loading}>{t("Flow.invitation")}</Button>
        </form>}
      </div>)}
    </>}
  </section>;
}
