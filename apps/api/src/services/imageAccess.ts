import type { Prisma } from "@prisma/client";
import type { AuthContext } from "../middleware/auth";
import { resolveRoleAccess } from "../middleware/auth";
import { ForbiddenError, NotFoundError, UnauthorizedError } from "../errors";
import { isActionAllowed, isTerminalEvent } from "../utils/stageChecks";
import { activeSharedRegistrationStatuses } from "./entryWorkflow";
import { findEventStudioRegistration } from "./eventStudioRegistration";

export type ImageResource = "events" | "users" | "studios" | "dancers";
export type ImageTarget =
  | { resource: Exclude<ImageResource, "dancers">; id: string }
  | { resource: "dancers"; id: string; eventId: string };

// Also used inside the replacement transaction: a middleware snapshot must not
// keep permissions after account/access/membership changes during file processing.
export async function imageAccess(db: Prisma.TransactionClient, session: AuthContext, target: ImageTarget, write: boolean) {
  const user = await db.user.findFirst({ where: { id: session.userId, sessionVersion: session.sessionVersion,
    active: true, emailVerified: true }, select: { id: true } });
  if (!user) throw new UnauthorizedError();
  const roles = await db.userRole.findMany({ where: { userId: user.id, removedAt: null },
    include: { role: { include: { permissions: { include: { permission: true } } } } } });
  const auth = resolveRoleAccess(roles);
  const permits = (permission: string, eventId: string) => auth.permissionsByEvent.get(eventId)?.has(permission) || auth.permissionsByEvent.get(null)?.has(permission);

  if (target.resource === "events") {
    const record = await db.event.findUnique({ where: { id: target.id }, select: { imagePath: true } });
    if (!record) throw new NotFoundError("Event");
    if (write && !auth.isAdmin) throw new ForbiddenError();
    return { path: record.imagePath, eventId: target.id, studioId: null, targetType: "EVENT" as const };
  }
  if (target.resource === "users") {
    const record = await db.user.findUnique({ where: { id: target.id }, select: { active: true, photoPath: true } });
    if (!record?.active) throw new NotFoundError("User");
    if (!auth.isAdmin && target.id !== user.id) throw new ForbiddenError("Account photo belongs to another user", "ownershipRequired");
    return { path: record.photoPath, eventId: null, studioId: null, targetType: "USER" as const };
  }
  if (target.resource === "dancers") {
    const dancer = await db.dancer.findFirst({ where: { id: target.id, deletedAt: null }, select: { studioId: true, photoPath: true } });
    if (!dancer) throw new NotFoundError("Dancer");
    const registration = await findEventStudioRegistration(db, target.eventId, dancer.studioId, user.id);
    if (!registration) throw new NotFoundError("Registration");
    if (!auth.isAdmin) {
      if (!permits("dancer.manage", registration.eventId) || registration.studio.representatives.length === 0
        || registration.status !== "APPROVED" || registration.studio.approvalStatus !== "APPROVED") {
        throw new ForbiddenError("Approved roster access required", "ownershipRequired");
      }
      if (write && !isActionAllowed(registration.event.stage, "dancer.manage", registration.canEditDuringReview)) {
        throw new ForbiddenError("Image changes not allowed in this event stage", "stageLocked");
      }
    }
    return { path: dancer.photoPath, eventId: registration.eventId, studioId: dancer.studioId, targetType: "DANCER" as const };
  }

  const studioId = target.id;
  const studio = await db.studio.findFirst({ where: { id: studioId, deletedAt: null }, select: {
    eventId: true, logoPath: true,
    representatives: { where: { userId: user.id, active: true }, select: { id: true } },
    registrations: { where: { status: { in: [...activeSharedRegistrationStatuses] } },
      select: { eventId: true, status: true, event: { select: { stage: true } } } },
  } });
  if (!studio) throw new NotFoundError("Studio");
  if (!auth.isAdmin) {
    if (studio.representatives.length === 0) throw new ForbiddenError("Active studio membership required", "ownershipRequired");
    if (write) {
      const active = studio.registrations.filter(row => !isTerminalEvent(row.event.stage));
      // Match the studio profile's authority until the legacy event agreement is retired.
      const exact = active.find(row => row.eventId === studio.eventId);
      if (!auth.permissionsByEvent.get(null)?.has("studio.manage")
        && !(exact?.status === "APPROVED" && permits("studio.manage", exact.eventId))) throw new ForbiddenError();
      if (!active.length || active.some(row => !isActionAllowed(row.event.stage, "studio.edit"))) {
        throw new ForbiddenError("Image changes not allowed in this event stage", "stageLocked");
      }
    }
  }
  return { path: studio.logoPath, eventId: null, studioId, targetType: "STUDIO" as const };
}
