import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";
import { writeLog, type RequestGroup, type Surface } from "./log";
import { observations, type RequestFailure } from "./requestState";

export const requestIdHeader = "X-Request-ID";
const methods = new Set(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]);

function requestGroup(path: string, surface: Surface): RequestGroup {
  if (path === "/health") return "health";
  if (path.startsWith("/api/v1/")) {
    const resource = path.split("/", 4)[3];
    switch (resource) {
      case "auth": case "content": case "events": case "images": case "invitations": case "studios": return resource;
      case "public": return "public-content";
      default: return "other";
    }
  }
  if (path.startsWith("/uploads/")) return "private-media";
  if (surface === "workspace" && (path === "/app" || path.startsWith("/app/"))) return "workspace";
  return surface === "api" ? "other" : "public-site";
}

export function observeHttp(surface: Surface): RequestHandler {
  return (req, res, next) => {
    // The festival rehearsal delegates to the API app on the same response.
    if (observations.has(res)) { next(); return; }
    const observation: { failure?: RequestFailure } = {};
    observations.set(res, observation);
    const requestId = randomUUID();
    const group = requestGroup(req.path, surface);
    const method = methods.has(req.method) ? req.method : "OTHER";
    const start = performance.now();
    res.set(requestIdHeader, requestId);

    res.once("finish", () => {
      writeLog(res.statusCode >= 500 ? "error" : "info", {
        event: "http_request", requestId, surface, group, method, outcome: "completed",
        statusCode: res.statusCode, durationMs: Math.round(performance.now() - start), ...observation,
      });
    });
    res.once("close", () => {
      if (res.writableFinished) return;
      writeLog(observation.failure ? "error" : "warn", {
        event: "http_request", requestId, surface, group, method, outcome: "aborted",
        statusCode: res.headersSent ? res.statusCode : null, durationMs: Math.round(performance.now() - start), ...observation,
      });
    });
    next();
  };
}
