import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../../auth/useAuth";
import { toUiError, type UiError } from "../../api/error";

type Notice = "created" | "resent" | "revoked" | "removed";
type Confirmation = {
  kind: "remove" | "revoke";
  event: string;
  person: string;
  role: string;
  execute: () => Promise<unknown>;
};

export function useStaffWorkspace<T>(read: () => Promise<T>) {
  const { user, sessionExpired } = useAuth();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [readCurrent, setReadCurrent] = useState(false);
  const [verifiedUser, setVerifiedUser] = useState<typeof user>(null);
  const [busy, setBusy] = useState(false);
  const [readError, setReadError] = useState<UiError | null>(null);
  const [commandError, setCommandError] = useState<UiError | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const section = useRef<HTMLElement>(null);
  const refresh = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const focusAfterClose = useRef<"error" | "trigger" | null>(null);
  const pending = useRef(false);
  const revision = useRef(0);
  const actor = useRef(user);
  useEffect(() => { actor.current = user; }, [user]);

  const readLatest = useCallback(() => {
    const request = ++revision.current;
    const reader = actor.current;
    return read().then(current => {
      if (request === revision.current) {
        setData(current);
        setVerifiedUser(reader);
        setReadCurrent(true);
      }
    }).catch((error: unknown) => {
      if (request === revision.current) setReadError(toUiError(error));
    }).finally(() => {
      if (request === revision.current) setLoading(false);
    });
  }, [read]);

  const cancelReads = useCallback(() => { revision.current++; }, []);
  useEffect(() => {
    void readLatest();
    return cancelReads;
  }, [readLatest, cancelReads]);

  const load = async () => {
    setLoading(true);
    setReadCurrent(false);
    setReadError(null);
    setCommandError(null);
    await readLatest();
  };

  useEffect(() => {
    if (confirmation || !focusAfterClose.current) return;
    const destination = focusAfterClose.current;
    focusAfterClose.current = null;
    if (destination === "error") {
      section.current?.querySelector<HTMLElement>(".ui-error-summary")?.focus();
    } else if (trigger.current?.isConnected && !trigger.current.disabled) {
      trigger.current.focus();
    } else {
      refresh.current?.focus();
    }
  }, [confirmation]);

  const fresh = readCurrent && !sessionExpired && verifiedUser === user;
  const disabled = busy || loading || !fresh;
  const close = (failed = false) => {
    focusAfterClose.current = failed ? "error" : "trigger";
    setConfirmation(null);
  };
  const confirm = (value: Confirmation, button: HTMLButtonElement) => {
    trigger.current = button;
    setConfirmation(value);
  };
  const run = async (execute: () => Promise<unknown>, result: Notice) => {
    if (disabled || pending.current) return;
    pending.current = true;
    setBusy(true);
    setReadCurrent(false);
    setCommandError(null);
    setNotice(null);
    let failed = false;
    try {
      await execute();
      setNotice(result);
      await load();
    } catch (error: unknown) {
      failed = true;
      setCommandError(toUiError(error));
    } finally {
      pending.current = false;
      setBusy(false);
      if (confirmation) close(failed);
    }
  };

  const attachSection = useCallback((element: HTMLElement | null) => { section.current = element; }, []);
  const attachRefresh = useCallback((element: HTMLButtonElement | null) => { refresh.current = element; }, []);
  return {
    data, loading, busy, fresh, disabled, sessionExpired, readError, commandError, notice,
    confirmation, attachSection, attachRefresh, load, run, confirm, close,
  };
}
