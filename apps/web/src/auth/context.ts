import type { Locale } from "../i18n/locale";
import type { UiError } from "../api/error";
import { createContext } from "react";
import type { LoginData, RegisterData } from "../api/auth";
import type { UserProfile } from "../api/client";
import type { DateFormat } from "@dance/schemas";

export interface AuthContextValue {
  user: UserProfile | null;
  initializing: boolean;
  loading: boolean;
  error: UiError | null;
  sessionExpired: boolean;
  login: (data: LoginData, options?: { switchAccount: boolean }) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: (scope?: "current" | "all") => Promise<void>;
  refreshUser: () => Promise<void>;
  savePreference: (locale: Locale | null) => Promise<void>;
  saveDateFormat: (format: DateFormat | null) => Promise<void>;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
