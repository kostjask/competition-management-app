import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { createHash } from "node:crypto";
import {
  CreatePerformanceBodySchema, UpdatePerformanceBodySchema, PerformanceSchema,
  PerformanceCollectionParamsSchema, PerformanceItemParamsSchema, PerformanceQuerySchema,
  PerformanceDeleteQuerySchema, PerformanceHistorySchema,
  PerformanceWithdrawalBodySchema, PerformanceRestoreBodySchema, PerformanceLifecycleResultSchema,
} from "@dance/schemas";
import { BaseController } from "./BaseController";
import { ConflictError, ForbiddenError, InternalServerError, NotFoundError } from "../errors";
import { isActionAllowed } from "../utils/stageChecks";
import { appendAudit } from "../services/audit";
import { serializeDto } from "../utils/dto";
import { guardEntryWrite, markEntryChanged, entrySettings } from "../services/entryWorkflow";
import { eventStudioRegistrationWhere, findEventStudioRegistration } from "../services/eventStudioRegistration";
import { readPerformanceCaptures, type PerformanceCapture } from "../services/performanceCapture";
import type { EntryField } from "@dance/schemas";

const performanceSelect = {
  deletedAt: true,
  teacher: true, author: true,
  revision: true,
  id: true, eventId: true, studioId: true, registrationId: true, title: true, durationSec: true, orderOnStage: true,
  categoryId: true, ageGroupId: true, formatId: true,
  participants: { select: { dancerId: true, dancer: { select: {
    revision: true, id: true, studioId: true, firstName: true, lastName: true, birthDate: true, photoUrl: true,
  } } }, orderBy: { dancerId: "asc" } },
} satisfies Prisma.PerformanceSelect;
type PerformanceRecord = Prisma.PerformanceGetPayload<{ select: typeof performanceSelect }>;

function serialize(performance: PerformanceRecord) {
  const { deletedAt, ...fields } = performance;
  const result = PerformanceSchema.safeParse({
    ...fields, archived: deletedAt != null, participants: performance.participants.map(({ dancerId, dancer }) => ({
      dancerId, dancer: { ...dancer, birthDate: dancer.birthDate.toISOString().slice(0, 10) },
    })),
  });
  if (!result.success) throw new InternalServerError();
  return result.data;
}

function serializeRead(performance: PerformanceRecord, capture: PerformanceCapture | null | undefined) {
  if (capture === undefined) return serialize(performance);
  const { deletedAt, participants: _participants, ...fields } = performance;
  if (!capture) return serializeDto(PerformanceSchema, {
    ...fields, archived: deletedAt !== null, capture: { source: "UNAVAILABLE" }, participants: [],
  });
  const { snapshot, capturedAt } = capture;
  return serializeDto(PerformanceSchema, {
    ...fields, archived: snapshot.archived,
    title: snapshot.title, durationSec: snapshot.durationSec, orderOnStage: snapshot.orderOnStage,
    teacher: snapshot.teacher ?? null, author: snapshot.author ?? null,
    categoryId: snapshot.configuration.category?.id ?? null,
    ageGroupId: snapshot.configuration.ageGroup?.id ?? null,
    formatId: snapshot.configuration.format?.id ?? null,
    capture: { source: "REVISION", studioName: snapshot.studioName, capturedAt },
    participants: snapshot.participants.map(({ dancerId, ...dancer }) => ({
      dancerId, dancer: { ...dancer, id: dancerId, studioId: snapshot.studioId, revision: null, photoUrl: null },
    })),
  });
}

export class PerformancesController extends BaseController {
  private async capture(req: Request, db: Prisma.TransactionClient, performance: PerformanceRecord, origin: "CREATE" | "EDIT" | "ARCHIVE" | "RESTORE") {
    const actorId = this.getUserId(req);
    await db.$executeRaw`SELECT capture_performance_revision(${performance.id}, ${origin}, ${actorId})`;
    await appendAudit(db, { action: origin === "CREATE" ? "PERFORMANCE_CREATED" : origin === "EDIT" ? "PERFORMANCE_UPDATED" : origin === "RESTORE" ? "PERFORMANCE_RESTORED" : "PERFORMANCE_ARCHIVED",
      actor: { kind: "USER", userId: actorId }, targetType: "PERFORMANCE", targetId: performance.id,
      eventId: performance.eventId, studioId: performance.studioId, metadata: { revision: performance.revision } });
  }
  private requirePermission(req: Request, eventId: string) {
    if (!this.isAdmin(req) && !this.hasPermission(req, "performance.manage", eventId) &&
      !this.hasPermission(req, "performance.manage", null)) throw new ForbiddenError();
  }

  private async requireAccess(req: Request, db: Prisma.TransactionClient, eventId: string, studioId: string, write = false) {
    this.requirePermission(req, eventId);
    const registration = await findEventStudioRegistration(db, eventId, studioId, this.getUserId(req));
    if (!registration) {
      if (!await db.studio.findFirst({ where: { id: studioId, eventId, deletedAt: null }, select: { id: true } })) throw new NotFoundError("Studio", studioId);
      throw new ConflictError("Performance ownership requires an event registration", undefined, "relationshipConflict");
    }
    if (this.isAdmin(req)) return registration;
    if (!registration.studio.representatives.length || registration.studio.approvalStatus !== "APPROVED" || registration.status !== "APPROVED") {
      throw new ForbiddenError("Access to studio performances denied", "ownershipRequired");
    }
    if (write && !isActionAllowed(registration.event.stage, "performance.manage", registration.canEditDuringReview) && !await entrySettings(db, eventId)) {
      throw new ForbiddenError("Performance management not allowed in current event stage", "stageLocked");
    }
    return registration;
  }

  private async findItem(req: Request, db: Prisma.TransactionClient, eventId: string, performanceId: string, write = false) {
    this.requirePermission(req, eventId);
    const performance = await db.performance.findFirst({
      where: { id: performanceId, eventId, ...(write && { deletedAt: null }) }, select: performanceSelect,
    });
    if (!performance) throw new NotFoundError("Performance", performanceId);
    const studioId = performance.studioId;
    const registration = await this.requireAccess(req, db, eventId, studioId, write);
    if (registration.id !== performance.registrationId) throw new NotFoundError("Performance", performanceId);
    return { performance, studioId, eventStage: registration.event.stage };
  }

  private async validateSelection(db: Prisma.TransactionClient, eventId: string, studioId: string,
    selection: { categoryId: string | null; ageGroupId: string | null; formatId: string | null; dancerIds: string[] }) {
    const [category, ageGroup, format, dancers] = await Promise.all([
      selection.categoryId === null ? null : db.danceCategory.findFirst({ where: { id: selection.categoryId, eventId }, select: { id: true } }),
      selection.ageGroupId === null ? null : db.ageGroup.findFirst({ where: { id: selection.ageGroupId, eventId }, select: { id: true } }),
      selection.formatId === null ? null : db.danceFormat.findFirst({ where: { id: selection.formatId, eventId }, select: { id: true } }),
      db.dancer.findMany({ where: { id: { in: selection.dancerIds }, studioId, deletedAt: null }, select: { id: true } }),
    ]);
    if ((selection.categoryId !== null && !category) || (selection.ageGroupId !== null && !ageGroup) || (selection.formatId !== null && !format)) {
      throw new ConflictError("Invalid event configuration", undefined, "invalidConfiguration");
    }
    if (dancers.length !== selection.dancerIds.length) throw new ConflictError("Participants must be active dancers of the performance studio", undefined, "invalidParticipants");
  }

  private async transaction<T>(work: (db: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    try { return await this.prisma.$transaction(work, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }); }
    catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        const target = error.meta?.target;
        if (Array.isArray(target) && (target.includes("operationId") || target.includes("creationOperationId") || (target.includes("performanceId") && target.includes("revision")))) {
          throw new ConflictError("Performance history changed; reload before retrying", undefined, "concurrentChange");
        }
        throw new ConflictError("Stage order is already reserved for this event", undefined, "orderReserved");
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2034", "P2003", "P2025"].includes(error.code)) {
        throw new ConflictError("Performance relationships changed; reload and retry", undefined, "relationshipConflict");
      }
      throw error;
    }
  }

  async list(req: Request, res: Response): Promise<void> {
    const { eventId } = PerformanceCollectionParamsSchema.parse(req.params);
    const { studioId, state } = PerformanceQuerySchema.parse(req.query);
    this.requirePermission(req, eventId);
    const rows = await this.prisma.$transaction(async db => {
      const event = await db.event.findUnique({ where: { id: eventId }, select: { stage: true } });
      if (!event) throw new NotFoundError("Event", eventId);
      if (studioId) await this.requireAccess(req, db, eventId, studioId);
      const scope = eventStudioRegistrationWhere(eventId);
      const performances = await db.performance.findMany({
        where: { eventId, deletedAt: state === "withdrawn" ? { not: null } : null, ...(studioId && { studioId }),
          registration: { ...scope, ...(!this.isAdmin(req) && { status: "APPROVED", studio: {
            ...scope.studio, approvalStatus: "APPROVED", representatives: { some: { userId: this.getUserId(req), active: true } },
          } }) },
        }, select: performanceSelect, orderBy: [{ orderOnStage: "asc" }, { id: "asc" }],
      });
      const captures = await readPerformanceCaptures(db, event.stage, performances);
      return performances.map(row => serializeRead(row, captures.get(row.id)));
    }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
    res.json(rows);
  }

  async getById(req: Request, res: Response): Promise<void> {
    const { eventId, performanceId } = PerformanceItemParamsSchema.parse(req.params);
    const row = await this.prisma.$transaction(async db => {
      const { performance, eventStage } = await this.findItem(req, db, eventId, performanceId);
      const captures = await readPerformanceCaptures(db, eventStage, [performance]);
      return serializeRead(performance, captures.get(performanceId));
    }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
    res.json(row);
  }

  async history(req: Request, res: Response): Promise<void> {
    const { eventId, performanceId } = PerformanceItemParamsSchema.parse(req.params);
    await this.findItem(req, this.prisma, eventId, performanceId);
    const revisions = await this.prisma.performanceRevision.findMany({
      where: { performanceId }, orderBy: { revision: "desc" },
      select: { revision: true, origin: true, capturedAt: true, actorId: true, snapshot: true },
    });
    res.json(serializeDto(PerformanceHistorySchema, revisions.map(({ actorId, capturedAt, ...row }) => ({
      ...row, capturedAt: capturedAt.toISOString(), actorKind: actorId === null ? "MIGRATION" : "USER",
    }))));
  }

  async create(req: Request, res: Response): Promise<void> {
    const { eventId } = PerformanceCollectionParamsSchema.parse(req.params);
    const body = CreatePerformanceBodySchema.parse(req.body);
    const { studioId, dancerIds, operationId, ...fields } = body;
    // Bind retries to the authenticated actor and route; never return another owner's entry.
    const { teacher, author, ...baseBody } = body;
    // Nullable new credits do not change a retained pre-credit creation retry's identity.
    const digestBody = { ...baseBody, ...(teacher !== null && { teacher }), ...(author !== null && { author }) };
    const digest = createHash("sha256").update(JSON.stringify([this.getUserId(req), eventId, digestBody])).digest("hex");
    const result = await this.transaction(async (db) => {
      const { id: registrationId } = await this.requireAccess(req, db, eventId, studioId);
      if (operationId) {
        const existing = await db.performance.findUnique({ where: { creationOperationId: operationId },
          select: { id: true, eventId: true, creationDigest: true, deletedAt: true } });
        if (existing) {
          if (existing.creationDigest !== digest || existing.eventId !== eventId || existing.deletedAt !== null) {
            throw new ConflictError("Creation changed; reconcile before retrying", undefined, "concurrentChange");
          }
          const { performance, eventStage } = await this.findItem(req, db, eventId, existing.id);
          const captures = await readPerformanceCaptures(db, eventStage, [performance]);
          return serializeRead(performance, captures.get(performance.id));
        }
      }
      const { event } = await this.requireAccess(req, db, eventId, studioId, true);
      await guardEntryWrite(db, eventId, studioId, ["entries"], this.isAdmin(req));
      await this.validateSelection(db, eventId, studioId, { ...fields, dancerIds });
      const created = await db.performance.create({
        data: { eventId, studioId, registrationId, ...fields,
          ...(operationId && { creationOperationId: operationId, creationDigest: digest }),
          participants: { createMany: { data: dancerIds.map((dancerId) => ({ dancerId })) } } },
        select: performanceSelect,
      });
      await this.capture(req, db, created, "CREATE");
      await markEntryChanged(db, eventId, studioId, ["entries"]);
      const captures = await readPerformanceCaptures(db, event.stage, [created]);
      return serializeRead(created, captures.get(created.id));
    });
    res.status(201).json(result);
  }

  async update(req: Request, res: Response): Promise<void> {
    const { eventId, performanceId } = PerformanceItemParamsSchema.parse(req.params);
    this.requirePermission(req, eventId);
    const { dancerIds, expectedRevision, ...fields } = UpdatePerformanceBodySchema.parse(req.body);
    const result = await this.transaction(async (db) => {
      const { performance, studioId, eventStage } = await this.findItem(req, db, eventId, performanceId, true);
      if (performance.revision !== expectedRevision) throw new ConflictError("Performance changed; reload before retrying", undefined, "concurrentChange");
      const changed: EntryField[] = [];
      for (const key of ["title", "categoryId", "ageGroupId", "formatId", "durationSec", "teacher", "author"] as const) if (fields[key] !== undefined) changed.push(key);
      if (dancerIds !== undefined) changed.push("participants");
      if (fields.orderOnStage !== undefined) changed.push("entries");
      await guardEntryWrite(db, eventId, studioId, changed, this.isAdmin(req), performanceId);
      await this.validateSelection(db, eventId, studioId, {
        categoryId: fields.categoryId === undefined ? performance.categoryId : fields.categoryId,
        ageGroupId: fields.ageGroupId === undefined ? performance.ageGroupId : fields.ageGroupId,
        formatId: fields.formatId === undefined ? performance.formatId : fields.formatId,
        dancerIds: dancerIds ?? performance.participants.map(({ dancerId }) => dancerId),
      });
      const updated = await db.performance.update({
        where: { id: performanceId, eventId, deletedAt: null, revision: expectedRevision },
        data: {
          revision: { increment: 1 },
          ...(fields.title !== undefined && { title: fields.title }),
          ...(fields.teacher !== undefined && { teacher: fields.teacher }),
          ...(fields.author !== undefined && { author: fields.author }),
          ...(fields.durationSec !== undefined && { durationSec: fields.durationSec }),
          ...(fields.orderOnStage !== undefined && { orderOnStage: fields.orderOnStage }),
          ...(fields.categoryId !== undefined && { categoryId: fields.categoryId }),
          ...(fields.ageGroupId !== undefined && { ageGroupId: fields.ageGroupId }),
          ...(fields.formatId !== undefined && { formatId: fields.formatId }),
          ...(dancerIds && { participants: {
            deleteMany: {}, createMany: { data: dancerIds.map((dancerId) => ({ dancerId })) },
          } }),
        }, select: performanceSelect,
      });
      await this.capture(req, db, updated, "EDIT");
      await markEntryChanged(db, eventId, studioId, changed);
      const captures = await readPerformanceCaptures(db, eventStage, [updated]);
      return serializeRead(updated, captures.get(updated.id));
    });
    res.json(result);
  }

  async delete(req: Request, res: Response): Promise<void> {
    if (req.body !== undefined) { await this.lifecycle(req, res); return; }
    const { eventId, performanceId } = PerformanceItemParamsSchema.parse(req.params);
    this.requirePermission(req, eventId);
    const { expectedRevision } = PerformanceDeleteQuerySchema.parse(req.query);
    await this.transaction(async (db) => {
      const { performance } = await this.findItem(req, db, eventId, performanceId, true);
      if (performance.revision !== expectedRevision) throw new ConflictError("Performance changed; reload before retrying", undefined, "concurrentChange");
      // Archiving a submitted dance is a retained withdrawal; other entries stay locked.
      const config = await entrySettings(db, eventId);
      if (config && !this.isAdmin(req)) {
        const deadline = config.settings.basic.deadline;
        const event = await db.event.findUniqueOrThrow({ where: { id: eventId }, select: { stage: true } });
        if (["FINALIZED", "ENDED", "CANCELLED"].includes(event.stage) || (deadline !== null && Date.parse(deadline) <= Date.now())) throw new ForbiddenError("Contact the organizer to withdraw after the entry window", "stageLocked");
      }
      const archived = await db.performance.update({
        where: { id: performanceId, eventId, deletedAt: null, revision: expectedRevision },
        data: { deletedAt: new Date(), deletedBy: this.getUserId(req), revision: { increment: 1 } }, select: performanceSelect,
      });
      await this.capture(req, db, archived, "ARCHIVE");
      await markEntryChanged(db, eventId, performance.studioId, ["entries"]);
    });
    res.status(204).send();
  }

  async lifecycle(req: Request, res: Response): Promise<void> {
    const { eventId, performanceId } = PerformanceItemParamsSchema.parse(req.params);
    const body = (req.method === "DELETE" ? PerformanceWithdrawalBodySchema : PerformanceRestoreBodySchema).parse(req.body);
    const actorId = this.getUserId(req);
    const digest = createHash("sha256").update(JSON.stringify([actorId, eventId, performanceId, body])).digest("hex");
    const result = await this.transaction(async db => {
      const { performance, studioId } = await this.findItem(req, db, eventId, performanceId);
      const existing = await db.performanceOperation.findUnique({ where: { operationId: body.operationId } });
      if (existing) {
        if (existing.digest !== digest || existing.performanceId !== performanceId || existing.actorId !== actorId) throw new ConflictError("Operation changed; compare before retrying", undefined, "concurrentChange");
        return { id: performanceId, revision: existing.revision, archived: existing.action === "WITHDRAW" };
      }
      await this.requireAccess(req, db, eventId, studioId, true);
      if (performance.revision !== body.expectedRevision || (performance.deletedAt !== null) !== (body.action === "RESTORE")) throw new ConflictError("Entry state changed; reload before retrying", undefined, "concurrentChange");
      const config = await entrySettings(db, eventId);
      if (!this.isAdmin(req)) {
        const event = await db.event.findUniqueOrThrow({ where: { id: eventId }, select: { stage: true } });
        if (["FINALIZED", "ENDED", "CANCELLED"].includes(event.stage)) throw new ForbiddenError("Contact the organizer", "stageLocked");
        if (body.action === "WITHDRAW" && config?.settings.basic.deadline && Date.parse(config.settings.basic.deadline) <= Date.now()) throw new ForbiddenError("Contact the organizer to withdraw after the entry deadline", "stageLocked");
        if (body.action === "RESTORE") await guardEntryWrite(db, eventId, studioId, ["entries"], false);
      }
      if (body.action === "RESTORE") await this.validateSelection(db, eventId, studioId, { ...performance, dancerIds: performance.participants.map(row => row.dancerId) });
      const updated = await db.performance.update({ where: { id: performanceId, revision: body.expectedRevision },
        data: { deletedAt: body.action === "WITHDRAW" ? new Date() : null, deletedBy: body.action === "WITHDRAW" ? actorId : null, revision: { increment: 1 } }, select: performanceSelect });
      await this.capture(req, db, updated, body.action === "WITHDRAW" ? "ARCHIVE" : "RESTORE");
      await markEntryChanged(db, eventId, studioId, ["entries"]);
      await db.performanceOperation.create({ data: { operationId: body.operationId, performanceId, actorId, digest, action: body.action, reason: body.reason, revision: updated.revision } });
      return { id: performanceId, revision: updated.revision, archived: updated.deletedAt !== null };
    });
    res.json(PerformanceLifecycleResultSchema.parse(result));
  }
}
