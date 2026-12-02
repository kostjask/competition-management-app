import { useBeforeUnload, useBlocker } from "react-router-dom";
import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "../../i18n/useTranslation";
import { sessionEvents } from "../../api/client";

export function useUnsaved(dirty: boolean, protectSearch = false, message?: string) {
  const { t } = useTranslation();
  const permitted = useRef(false);
  useEffect(() => {
    const allowSignOut = () => { permitted.current = true; };
    sessionEvents.addEventListener("signedOut", allowSignOut);
    return () => sessionEvents.removeEventListener("signedOut", allowSignOut);
  }, []);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !permitted.current &&
    (currentLocation.pathname !== nextLocation.pathname || (protectSearch && currentLocation.search !== nextLocation.search)));
  useEffect(() => {
    if (blocker.state === "blocked") {
      if (window.confirm(message ?? t("Roster.discard"))) blocker.proceed(); else blocker.reset();
    }
  }, [blocker, message, t]);
  useBeforeUnload(useCallback(event => { if (dirty && !permitted.current) { event.preventDefault(); event.returnValue = ""; } }, [dirty]));
  return () => { permitted.current = true; };
}
