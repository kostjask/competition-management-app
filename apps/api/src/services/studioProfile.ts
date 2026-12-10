import { isDeepStrictEqual } from "node:util";
import { Prisma, type PrismaClient } from "@prisma/client";
import {
  ReviewReasonSchema, StudioCommandReceiptSchema, StudioProfileFieldSchema,
  type UpdateStudioInput, type UpdateStudioApprovalInput,
} from "@dance/schemas";
import { ConflictError, ForbiddenError, NotFoundError, UnauthorizedError } from "../errors";
import { resolveRoleAccess, type AuthContext } from "../middleware/auth";
import { isTerminalEvent } from "../utils/stageChecks";
import { appendAudit } from "./audit";
import { activeSharedRegistrationStatuses, guardScheduleSources, markStudioNameChanged } from "./entryWorkflow";
import { jsonDigest } from "./jsonDigest";
import { applicationWindowOpen, assertApplicationWindow, reconcileRepresentativeAccess, registrationTransaction } from "./registrationPolicy";
import { queueReviewNotice } from "./reviewNotifications";

type Command = { action: "UPDATE_PROFILE"; body: UpdateStudioInput }
  | { action: "SET_APPROVAL"; body: UpdateStudioApprovalInput }
  | { action: "ARCHIVE"; body: Pick<UpdateStudioInput, "operationId" | "expectedRevision"> };

function conflict() {
  return new ConflictError("Reload the studio before changing it", undefined, "concurrentChange");
}

export async function writeStudioProfile(prisma: PrismaClient, auth: AuthContext, studioId: string, command: Command) {
  const { action, body } = command;
  const { operationId, expectedRevision } = body;
  const actorId = auth.userId;
  const digest = jsonDigest({ actorId, studioId, ...command });
  try {
    return await registrationTransaction(prisma, async db => {
      const account = await db.user.findFirst({ where: {
        id: actorId, active: true, emailVerified: true, sessionVersion: auth.sessionVersion,
      }, select: { id: true } });
      if (!account) throw new UnauthorizedError();
      const { isAdmin, permissionsByEvent } = resolveRoleAccess(await db.userRole.findMany({
        where: { userId: actorId, removedAt: null },
        include: { role: { include: { permissions: { include: { permission: true } } } } },
      }));
      if (action === "SET_APPROVAL" && !isAdmin) throw new ForbiddenError("Only admins can decide studio approval");

      const studio = await db.studio.findUnique({ where: { id: studioId }, include: {
        representatives: { where: { active: true }, select: { userId: true } },
        registrations: { orderBy: { id: "asc" }, select: { id: true, eventId: true, status: true,
          event: { select: { stage: true, registrationDeadline: true } } } },
      } });
      if (!studio || (studio.deletedAt && action !== "ARCHIVE")) throw new NotFoundError("Studio", studioId);
      if (!isAdmin && !studio.representatives.some(member => member.userId === actorId)) {
        throw new ForbiddenError("Active studio membership required", "ownershipRequired");
      }

      const prior = await db.studioOperation.findUnique({ where: { operationId } });
      if (studio.deletedAt && (!prior || prior.studioId !== studioId || prior.action !== "ARCHIVE")) {
        throw new NotFoundError("Studio", studioId);
      }
      const now = new Date();
      const active = studio.registrations.filter(row => !isTerminalEvent(row.event.stage) &&
        activeSharedRegistrationStatuses.some(status => status === row.status));
      // Other retained registrations can impose locks. Only the audited
      // legacy event agreement can establish event-scoped authority before cutover.
      const exact = active.find(row => row.eventId === studio.eventId);
      const managesStudio = isAdmin || permissionsByEvent.get(null)?.has("studio.manage")
        || (exact?.status === "APPROVED" && permissionsByEvent.get(exact.eventId)?.has("studio.manage"));
      const mayCorrect = action === "UPDATE_PROFILE" && studio.approvalStatus !== "APPROVED" && exact
        && (exact.status === "PENDING" || exact.status === "APPROVED");
      if (!studio.deletedAt && !managesStudio && !mayCorrect) throw new ForbiddenError("Studio management permission required");
      if (prior) {
        if (prior.digest !== digest) throw conflict();
        return StudioCommandReceiptSchema.parse({ operationId, studioId, action, revision: prior.revision, archived: prior.archived });
      }
      if (studio.revision !== expectedRevision) throw conflict();

      let data: Prisma.StudioUpdateInput = {};
      let nextStatus = studio.approvalStatus;
      let nextReason = studio.approvalReason;
      const actor = { kind: "USER", userId: actorId } as const;
      const archive = action === "ARCHIVE";
      const fields = command.action === "UPDATE_PROFILE" ? command.body : undefined;
      const changedFields = StudioProfileFieldSchema.options.filter(key => fields?.[key] !== undefined && !isDeepStrictEqual(fields[key], studio[key]));
      const nameChanged = changedFields.includes("name");
      if (command.action === "UPDATE_PROFILE") {
        if (!isAdmin) for (const row of active) assertApplicationWindow(row.event, now);
        const { name, country, city, directorName, directorPhone, invoiceDetails } = command.body;
        if (changedFields.length) {
          data = { ...(name !== undefined && { name }), ...(country !== undefined && { country }),
            ...(city !== undefined && { city }), ...(directorName !== undefined && { directorName }),
            ...(directorPhone !== undefined && { directorPhone }),
            ...(invoiceDetails !== undefined && { invoiceDetails: invoiceDetails === null ? Prisma.DbNull : invoiceDetails }) };
        }
        if (nameChanged || changedFields.includes("country") || changedFields.includes("city")) {
          nextStatus = "PENDING";
          nextReason = null;
        }
      } else if (command.action === "SET_APPROVAL") {
        nextStatus = command.body.status;
        nextReason = nextStatus === "REJECTED" ? command.body.reason ?? null : null;
      } else {
        data = { deletedAt: now, deletedBy: actorId };
      }

      const approvalChanged = nextStatus !== studio.approvalStatus || nextReason !== studio.approvalReason;
      const accessRemoved = studio.approvalStatus === "APPROVED" && nextStatus !== "APPROVED";
      if (nameChanged || accessRemoved || archive) for (const row of active) guardScheduleSources(row.event.stage);
      if (nameChanged) for (const row of active) await markStudioNameChanged(db, row.id, row.eventId, now);

      const changed = changedFields.length > 0 || approvalChanged || archive;
      const revision = changed ? expectedRevision + 1 : expectedRevision;
      if (changed) {
        await db.studio.update({ where: { id: studioId, revision: expectedRevision, deletedAt: null },
          data: { ...data, revision, approvalStatus: nextStatus, approvalReason: nextReason } });
        if (approvalChanged || archive) {
          const members = studio.representatives.map(member => member.userId);
          for (const row of studio.registrations) await reconcileRepresentativeAccess(db, row.eventId, members, actorId);
        }
        await appendAudit(db, { actor, targetType: "STUDIO", targetId: studioId, studioId,
          action: archive ? "STUDIO_ARCHIVED" : action === "SET_APPROVAL" ? "STUDIO_APPROVAL_CHANGED" : "STUDIO_PROFILE_UPDATED",
          metadata: { revision, operationId, ...(changedFields.length > 0 && { studioFields: changedFields }),
            ...(approvalChanged && { fromStatus: studio.approvalStatus, toStatus: nextStatus,
              reasonCode: ReviewReasonSchema.nullable().parse(nextReason) }) },
        });
        if (approvalChanged) await queueReviewNotice(db, { studioId, revision });
      }
      const receipt = StudioCommandReceiptSchema.parse({ operationId, studioId, action, revision, archived: archive });
      await db.studioOperation.create({ data: { ...receipt, actorId, digest } });
      return receipt;
    }, { retryWriteConflict: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw conflict();
    throw error;
  }
}
