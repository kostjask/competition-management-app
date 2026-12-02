import type { PrismaClient } from "@prisma/client";
import type { RequestHandler } from "express";
import { markRequestFailure } from "./requestState";

export function databaseHealth(prisma: PrismaClient, unavailableStatus: 500 | 503): RequestHandler {
  let pending: Promise<boolean> | undefined;
  return async (_req, res) => {
    // Share the probe during a slow outage. Further requests do not start more
    // queries until the previous query settles, even after its response deadline.
    pending ??= new Promise(resolve => {
      const deadline = setTimeout(() => resolve(false), 3000).unref();
      void Promise.resolve().then(() => prisma.$queryRaw`SELECT 1`).then(
        () => resolve(true),
        () => resolve(false),
      ).finally(() => { clearTimeout(deadline); pending = undefined; });
    });
    const ready = await pending;
    if (res.destroyed) return;
    if (!ready) markRequestFailure(res, "database_unavailable");
    res.status(ready ? 200 : unavailableStatus).json({ status: ready ? "ok" : "error" });
  };
}
