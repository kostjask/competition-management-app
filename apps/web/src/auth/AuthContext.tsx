import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toUiError, ApiError, type UiError } from "../api/error";
import { saveAccountDateFormat, saveAccountLocale, getCurrentUser, login as loginApi, logout as logoutApi, register as registerApi, type LoginData, type RegisterData } from "../api/auth";
import type { DateFormat } from "@dance/schemas";
import { clearLegacyToken, sessionEvents } from "../api/client";
import type { UserProfile } from "../api/client";
import { useLanguage } from "../i18n/useLanguage";
import type { Locale } from "../i18n/locale";
import { AuthContext } from "./context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const { reconcileAccountLocale } = useLanguage();
  const [user, setUser] = useState<UserProfile | null>(null);
  const current = useRef<UserProfile | null>(null);
  const channel = useRef<BroadcastChannel | null>(null);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState<UiError | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const clearError = useCallback(() => setError(null), []);
  const loadUser = useCallback(async () => {
    try {
      const profile = await getCurrentUser();
      current.current = profile; setUser(profile); setSessionExpired(false); setError(null);
      return profile;
    } catch (err: unknown) {
      if (!(err instanceof ApiError && err.statusCode === 401)) setError(toUiError(err));
      else if (current.current) setSessionExpired(true);
      else setError(null);
      throw err;
    } finally { setLoading(false); }
  }, []);
  const refreshUser = useCallback(async () => {
    const wasGuest = !current.current;
    setLoading(true); await loadUser();
    if (wasGuest) channel.current?.postMessage("changed");
  }, [loadUser]);
  useEffect(() => {
    clearLegacyToken();
    let active = true;
    void getCurrentUser().then(profile => {
      if (active) { current.current = profile; setUser(profile); setError(null); }
    }).catch((err: unknown) => {
      if (active && !(err instanceof ApiError && err.statusCode === 401)) setError(toUiError(err));
    }).finally(() => { if (active) { setLoading(false); setInitializing(false); } });
    const expired = () => { if (current.current) setSessionExpired(true); };
    sessionEvents.addEventListener("expired", expired);
    const otherTabs = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("dance-session");
    channel.current = otherTabs;
    if (otherTabs) otherTabs.onmessage = event => {
      if (event.data === "changed") {
        if (current.current) expired(); else void loadUser().catch(() => {});
      }
    };
    return () => { active = false; sessionEvents.removeEventListener("expired", expired); otherTabs?.close(); channel.current = null; };
  }, [loadUser]);
  const login = useCallback(async (data: LoginData, options?: { switchAccount: boolean }) => {
    if (current.current && sessionExpired && !options?.switchAccount && data.email.trim().toLowerCase() !== current.current.email) throw new ApiError(403, "Account mismatch", undefined, "FORBIDDEN", "permissionDenied");
    setLoading(true); setError(null);
    try { await loginApi(data); await loadUser(); channel.current?.postMessage("changed"); }
    catch (err: unknown) { setError(toUiError(err)); throw err; }
    finally { setLoading(false); }
  }, [loadUser, sessionExpired]);
  const register = useCallback(async (data: RegisterData) => {
    setLoading(true); setError(null);
    try { await registerApi(data); } // Registration never establishes a session.
    catch (err: unknown) { setError(toUiError(err)); throw err; }
    finally { setLoading(false); }
  }, []);
  const logout = useCallback(async (scope: "current" | "all" = "current") => {
    setLoading(true); setError(null);
    try { await logoutApi(scope); }
    catch (err: unknown) { if (!(scope === "current" && err instanceof ApiError && err.statusCode === 401)) { setError(toUiError(err)); throw err; } }
    finally { setLoading(false); }
    sessionEvents.dispatchEvent(new Event("signedOut"));
    current.current = null; setUser(null); setSessionExpired(false);
    channel.current?.postMessage("changed");
  }, []);
  useEffect(() => { reconcileAccountLocale(user?.preferredLocale ?? null); }, [user, reconcileAccountLocale]);
  const savePreference = useCallback(async (locale: Locale | null) => {
    await saveAccountLocale(locale);
    await loadUser();
  }, [loadUser]);
  const saveDateFormat = useCallback(async (format: DateFormat | null) => {
    const owner = current.current?.id;
    const saved = await saveAccountDateFormat(format);
    if (current.current && current.current.id === owner) {
      const profile = { ...current.current, ...saved };
      current.current = profile;
      setUser(profile);
    }
  }, []);
  const value = useMemo(() => ({ user, initializing, loading, error, sessionExpired, login, register, logout, refreshUser, savePreference, saveDateFormat, clearError }), [user, initializing, loading, error, sessionExpired, login, register, logout, refreshUser, savePreference, saveDateFormat, clearError]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
