import { config } from "../config/env";
import type { RequestFailure } from "./requestState";

const priorities = { debug: 0, info: 1, warn: 2, error: 3 };
type Level = keyof typeof priorities;
export type Surface = "api" | "studio" | "festival" | "workspace";
export type RequestGroup = "auth" | "content" | "events" | "health" | "images" | "invitations" | "private-media" | "public-content" | "public-site" | "studios" | "workspace" | "other";

type LogEvent =
  | { event: "http_request"; requestId: string; surface: Surface; group: RequestGroup; method: string;
      outcome: "completed" | "aborted"; statusCode: number | null; durationMs: number; failure?: RequestFailure }
  | { event: "server_listening"; surface: Surface; port: number; developmentAuth?: boolean }
  | { event: "runtime_failure"; component: "process" | "music_storage" | "content_cleanup" | "email_worker" | "music_cleanup" | "image_cleanup" | "account_recovery" }
  | { event: "email_retry_scheduled" };

// Only bounded event names and explicitly selected operational fields belong here.
export function writeLog(level: Level, record: LogEvent): void {
  if (priorities[level] < priorities[config.dev.logLevel]) return;
  const line = JSON.stringify({ timestamp: new Date().toISOString(), level, ...record });
  if (level === "error" || level === "warn") console.error(line);
  else console.log(line);
}
