import { useEffect, useId, useRef, useState } from "react";
import { ErrorFeedback } from "../components/ErrorFeedback";
import { Button } from "../components/ui/Foundation";
import { useTranslation } from "../i18n/useTranslation";
import { useAuth } from "./useAuth";

export function SignOutActions({ allowAll = false, onSignedOut }: { allowAll?: boolean; onSignedOut?: () => void }) {
  const { logout, loading, error, clearError } = useAuth();
  const { t } = useTranslation();
  const [scope, setScope] = useState<"current" | "all">();
  const current = useRef<HTMLButtonElement>(null);
  const everywhere = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);
  const previous = useRef<typeof scope>(undefined);
  const descriptionId = useId();

  useEffect(() => {
    if (scope) cancel.current?.focus();
    else if (previous.current) (previous.current === "all" ? everywhere : current).current?.focus();
    previous.current = scope;
  }, [scope]);
  useEffect(() => {
    if (scope && error && !loading && document.activeElement === document.body) confirm.current?.focus();
  }, [scope, error, loading]);

  const choose = (next: typeof scope) => { clearError(); setScope(next); };
  return <div className="workspace-sign-out">
    <ErrorFeedback error={error} />
    {scope ? <div role="group" aria-describedby={descriptionId} className="workspace-sign-out">
      <p id={descriptionId}>{t(scope === "all" ? "Shell.logoutAllConfirm" : "Shell.logoutConfirm")}</p>
      <Button ref={cancel} variant="secondary" disabled={loading} onClick={() => choose(undefined)}>{t("Staff.cancel")}</Button>
      <Button ref={confirm} pending={loading} onClick={() => { void logout(scope).then(() => onSignedOut?.()).catch(() => {}); }}>
        {t(scope === "all" ? "Shell.logoutAll" : "Shell.logout")}
      </Button>
    </div> : <>
      <Button ref={current} variant="quiet" disabled={loading} onClick={() => choose("current")}>{t("Shell.logout")}</Button>
      {allowAll && <Button ref={everywhere} variant="quiet" disabled={loading} onClick={() => choose("all")}>{t("Shell.logoutAll")}</Button>}
    </>}
  </div>;
}
