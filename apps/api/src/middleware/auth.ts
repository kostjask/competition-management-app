import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { PrismaClient } from "@prisma/client";
import { UnauthorizedError } from "../errors";
import { config } from "../config/env";
import { browserSessionDigest, cookieToken } from "../services/browserSession";

export interface AuthContext {
  userId: string;
  sessionVersion: number;
  browserSession?: { digest: string; expiresAt: Date };
  isAdmin: boolean;
  permissionsByEvent: Map<string | null, Set<string>>;
}

export function createAuthMiddleware(prisma: PrismaClient) {
  return async function authMiddleware(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    let identity: { id: string; sessionVersion: number } | { email: string };
    let browserSession: AuthContext["browserSession"];
    if (config.dev.authBypass) {
      identity = { email: config.dev.authEmail };
    } else {
      const authHeader = req.headers.authorization;
      const cookie = cookieToken(req);
      if (authHeader !== undefined && cookie !== undefined) return next(new UnauthorizedError());
      if (authHeader !== undefined && !authHeader.startsWith("Bearer ")) return next(new UnauthorizedError());
      const token = cookie ?? authHeader?.slice("Bearer ".length).trim();
      if (!token) return next(new UnauthorizedError());
      try {
        const payload = jwt.verify(token, config.auth.jwtSecret);
        if (typeof payload !== "object" || typeof payload.userId !== "string" || !payload.userId) throw new Error("Invalid identity");
        if (cookie !== undefined ? payload.transport !== "cookie" : payload.transport !== undefined) throw new Error("Wrong transport");
        if (typeof payload.sessionVersion !== "number" || !Number.isInteger(payload.sessionVersion) || payload.sessionVersion < 0 || payload.sessionVersion > 2147483647) throw new Error("Invalid session revision");
        identity = { id: payload.userId, sessionVersion: payload.sessionVersion };
        if (cookie !== undefined) {
          if (typeof payload.exp !== "number" || !Number.isSafeInteger(payload.exp)) throw new Error("Invalid browser session expiry");
          const expiresAt = new Date(payload.exp * 1000);
          if (!Number.isFinite(expiresAt.getTime())) throw new Error("Invalid browser session expiry");
          browserSession = { digest: browserSessionDigest(token), expiresAt };
        }
      } catch {
        return next(new UnauthorizedError());
      }
    }

    // Eligibility is checked on every request, before any role/admin bypass.
    // A valid JWT alone cannot keep a deleted, disabled or unverified account active.
    const user = await prisma.user.findFirst({
      where: { ...identity, active: true, emailVerified: true }, select: { id: true, sessionVersion: true },
    });
    if (!user) return next(new UnauthorizedError());
    if (browserSession && await prisma.revokedBrowserSession.findUnique({ where: { digest: browserSession.digest }, select: { digest: true } })) return next(new UnauthorizedError());
    const userId = user.id;

    const roles = await prisma.userRole.findMany({
      where: { userId, removedAt: null },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
      },
    });

    const { isAdmin, permissionsByEvent } = resolveRoleAccess(roles);

    req.auth = { userId, sessionVersion: user.sessionVersion, ...(browserSession && { browserSession }), isAdmin, permissionsByEvent };

    return next();
  };
}

export function resolveRoleAccess(roles: readonly { eventId: string | null; role: { key: string; permissions: readonly { permission: { key: string } }[] } }[]) {
  const permissionsByEvent = new Map<string | null, Set<string>>();
  let isAdmin = false;

  for (const ur of roles) {
    if (ur.role.key === "admin" && ur.eventId === null) {
      isAdmin = true;
      break;
    }
    if (ur.role.key === "admin" || (["judge", "moderator"].includes(ur.role.key) && ur.eventId === null)) continue;
    const eventKey = ur.eventId ?? null;
    if (!permissionsByEvent.has(eventKey))
      permissionsByEvent.set(eventKey, new Set());
    for (const rp of ur.role.permissions) {
      permissionsByEvent.get(eventKey)!.add(rp.permission.key);
    }
  }

  return { isAdmin, permissionsByEvent };
}
