import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import {
  IdSchema, StudioCommandSchema, StudioIdParamsSchema, StudioIdRepIdParamsSchema,
  StudioSchema, StudioRepresentativeSchema, UpdateStudioBodySchema, UpdateRepresentativeBodySchema,
  UpdateStudioApprovalBodySchema,
} from "@dance/schemas";
import { ForbiddenError, InternalServerError, NotFoundError, UnauthorizedError } from "../errors";
import { isActionAllowed } from "../utils/stageChecks";
import { BaseController } from "./BaseController";
import { assertApplicationWindow, registrationTransaction } from "../services/registrationPolicy";
import { readStudioReview, retryReviewNotice } from "../services/reviewNotifications";
import { writeStudioProfile } from "../services/studioProfile";
import { findEventStudioRegistration } from "../services/eventStudioRegistration";

const representativeSelect = {
  id: true, studioId: true, userId: true, name: true, email: true, active: true, createdAt: true,
} satisfies Prisma.StudioRepresentativeSelect;
const studioSelect = {
  id: true, eventId: true, revision: true, name: true, approvalStatus: true, approvalReason: true, country: true, city: true,
  directorName: true, directorPhone: true, invoiceDetails: true, logoUrl: true,
  representatives: { where: { active: true }, select: representativeSelect, orderBy: { id: "asc" } },
  registrations: { select: {
    id: true, studioId: true, eventId: true, status: true, canEditDuringReview: true, revision: true, decisionReason: true, createdAt: true, updatedAt: true,
  }, orderBy: { id: "asc" } },
} satisfies Prisma.StudioSelect;
type StudioRecord = Prisma.StudioGetPayload<{ select: typeof studioSelect }>;
type RepresentativeRecord = Prisma.StudioRepresentativeGetPayload<{ select: typeof representativeSelect }>;

function serializeRepresentative(rep: RepresentativeRecord) {
  const result = StudioRepresentativeSchema.safeParse({ ...rep, createdAt: rep.createdAt.toISOString() });
  if (!result.success) throw new InternalServerError();
  return result.data;
}

function serialize(studio: StudioRecord) {
  const { representatives, registrations } = studio;
  const result = StudioSchema.safeParse({
    id: studio.id, revision: studio.revision, name: studio.name, approvalStatus: studio.approvalStatus, approvalReason: studio.approvalReason,
    country: studio.country, city: studio.city, directorName: studio.directorName,
    directorPhone: studio.directorPhone, invoiceDetails: studio.invoiceDetails, logoUrl: studio.logoUrl,
    representatives: representatives.map(serializeRepresentative),
    registrations: registrations.filter(row => row.eventId === studio.eventId).map(row => ({
      ...row, createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString(),
    })),
  });
  if (!result.success) throw new InternalServerError();
  return result.data;
}

export class StudiosController extends BaseController {
  private async requireAccess(req: Request, db: Prisma.TransactionClient, studioId: string) {
    const studio = await db.studio.findFirst({
      where: { id: studioId, deletedAt: null },
      select: studioSelect,
    });
    if (!studio) throw new NotFoundError("Studio", studioId);
    if (!this.isAdmin(req) && !studio.representatives.some(r => r.userId === this.getUserId(req))) {
      throw new ForbiddenError("Access to studio denied", "ownershipRequired");
    }
    return studio;
  }

  async getAll(req: Request, res: Response): Promise<void> {
    const studios = await this.prisma.studio.findMany({
      where: { deletedAt: null, ...(!this.isAdmin(req) && {
        representatives: { some: { userId: this.getUserId(req), active: true } },
      }) }, select: studioSelect, orderBy: [{ name: "asc" }, { id: "asc" }],
    });
    res.json(studios.map(serialize));
  }

  async getById(req: Request, res: Response): Promise<void> {
    const { studioId } = StudioIdParamsSchema.parse(req.params);
    res.json(serialize(await this.requireAccess(req, this.prisma, studioId)));
  }

  async update(req: Request, res: Response): Promise<void> {
    const { studioId } = StudioIdParamsSchema.parse(req.params);
    const body = UpdateStudioBodySchema.parse(req.body);
    if (!req.auth) throw new UnauthorizedError();
    res.json(await writeStudioProfile(this.prisma, req.auth, studioId, { action: "UPDATE_PROFILE", body }));
  }

  async delete(req: Request, res: Response): Promise<void> {
    const { studioId } = StudioIdParamsSchema.parse(req.params);
    const body = StudioCommandSchema.parse(req.body);
    if (!req.auth) throw new UnauthorizedError();
    res.json(await writeStudioProfile(this.prisma, req.auth, studioId, { action: "ARCHIVE", body }));
  }

  async review(req: Request, res: Response): Promise<void> {
    const { studioId } = StudioIdParamsSchema.parse(req.params);
    const review = await registrationTransaction(this.prisma, async db => {
      const studio = await db.studio.findUnique({ where: { id: studioId },
        select: { representatives: { where: { active: true, userId: this.getUserId(req) }, select: { id: true } } } });
      if (!studio) throw new NotFoundError("Studio", studioId);
      if (!this.isAdmin(req) && !studio.representatives.length) throw new ForbiddenError("Active studio membership required", "ownershipRequired");
      return readStudioReview(db, studioId);
    });
    res.json(review);
  }

  async retryNotification(req: Request, res: Response): Promise<void> {
    if (!this.isAdmin(req)) throw new ForbiddenError();
    const { studioId, notificationId } = StudioIdParamsSchema.extend({ notificationId: IdSchema }).parse(req.params);
    z.strictObject({}).parse(req.body ?? {});
    await registrationTransaction(this.prisma, db => retryReviewNotice(db, { studioId }, notificationId));
    res.status(204).send();
  }

  async updateRepresentative(req: Request, res: Response): Promise<void> {
    const { studioId, representativeId } = StudioIdRepIdParamsSchema.parse(req.params);
    const body = UpdateRepresentativeBodySchema.parse(req.body);
    const result = await registrationTransaction(this.prisma, async db => {
      const studio = await this.requireAccess(req, db, studioId);
      if (!this.isAdmin(req)) {
        const application = await findEventStudioRegistration(db, studio.eventId, studioId, this.getUserId(req));
        if (!application) throw new NotFoundError("Registration");
        if (application.status === "PENDING" || (application.status === "APPROVED" && studio.approvalStatus !== "APPROVED")) {
          assertApplicationWindow(application.event);
        } else {
          if (!this.hasPermission(req, "studio.manage", application.eventId) && !this.hasPermission(req, "studio.manage", null)) {
            throw new ForbiddenError("Studio management permission required");
          }
          if (!isActionAllowed(application.event.stage, "studio.edit")) {
            throw new ForbiddenError("Studio edits not allowed in current event stage", "stageLocked");
          }
        }
      }
      const rep = await db.studioRepresentative.findFirst({
        where: { id: representativeId, studioId, active: true }, select: representativeSelect,
      });
      if (!rep) throw new NotFoundError("Representative", representativeId);
      if (!this.isAdmin(req) && rep.userId !== this.getUserId(req)) throw new ForbiddenError();
      return serializeRepresentative(await db.studioRepresentative.update({
        where: { id: representativeId, studioId, active: true },
        data: { ...(body.name !== undefined && { name: body.name }), ...(body.email !== undefined && { email: body.email }) },
        select: representativeSelect,
      }));
    });
    res.json(result);
  }

  async updateStudioApproval(req: Request, res: Response): Promise<void> {
    if (!this.isAdmin(req)) throw new ForbiddenError("Only admins can decide studio approval");
    const { studioId } = StudioIdParamsSchema.parse(req.params);
    const parsed = UpdateStudioApprovalBodySchema.parse(req.body);
    const body = { ...parsed, reason: parsed.status === "REJECTED" ? parsed.reason : null };
    if (!req.auth) throw new UnauthorizedError();
    res.json(await writeStudioProfile(this.prisma, req.auth, studioId, { action: "SET_APPROVAL", body }));
  }
}
