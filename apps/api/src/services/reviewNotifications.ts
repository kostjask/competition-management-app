import type { Prisma } from "@prisma/client";
import { ApplicationReviewSchema, AuditMetadataSchema, StudioReviewSchema } from "@dance/schemas";
import { config } from "../config/env";
import { queueEmail } from "./emailQueue";
import { ConflictError, ForbiddenError, NotFoundError } from "../errors";
import { serializeEstimate } from "./applicationEstimates";
import { eventStudioRegistrationWhere } from "./eventStudioRegistration";

function expiredDelivery(delivery: { state: string; expiresAt: Date }, now: Date) {
  return delivery.state === "CANCELLED" || (delivery.state === "PENDING" && delivery.expiresAt <= now);
}

export async function queueReviewNotice(tx: Prisma.TransactionClient, subject: { studioId: string; revision: number; registrationId?: string }) {
  // Contact fields are editable business details, never notification identity.
  const members = await tx.studioRepresentative.findMany({ where: { studioId: subject.studioId, active: true,
    user: { active: true, emailVerified: true } }, select: { user: { select: { id: true, email: true, preferredLocale: true } } } });
  const notice = await tx.reviewNotice.create({ data: { revision: subject.revision,
    ...(subject.registrationId ? { registrationId: subject.registrationId, axis: "EVENT" } : { studioId: subject.studioId, axis: "ORGANIZATION" }),
    mode: !members.length ? "NO_RECIPIENT" : config.email.provider === "fake" ? "SIMULATED" : "QUEUED" } });
  for (const { user } of members) await queueEmail(tx, { kind: "reviewChanged", to: user.email, locale: user.preferredLocale ?? "et" }, notice.id, user.id);
}

export async function retryReviewNotice(tx: Prisma.TransactionClient, subject: { studioId: string; eventId?: string }, noticeId: string) {
  const { eventId, studioId } = subject;
  const notice = await tx.reviewNotice.findFirst({ where: { id: noticeId,
    ...(eventId ? { registration: { ...eventStudioRegistrationWhere(eventId), studioId } } : { studio: { id: studioId, deletedAt: null } }) },
    include: { deliveries: { where: { supersededAt: null } } } });
  if (!notice) throw new NotFoundError("Notification");
  if (notice.mode !== "QUEUED") return;
  const now = new Date();
  const expired = notice.deliveries.filter(row => expiredDelivery(row, now));
  if (expired.length && config.email.provider !== "resend") throw new ConflictError("Email delivery is unavailable", undefined, "concurrentChange");
  for (const delivery of expired) {
    // Historical deliveries without a retained account binding cannot be retargeted.
    if (!delivery.reviewRecipientId) throw new ConflictError("Notification has no recipient binding", undefined, "concurrentChange");
    const member = await tx.studioRepresentative.findFirst({ where: { studioId, userId: delivery.reviewRecipientId,
      active: true, user: { active: true, emailVerified: true } },
      select: { user: { select: { id: true, email: true, preferredLocale: true } } } });
    if (!member) throw new ForbiddenError("Active verified owner required", "ownershipRequired");
    await tx.emailDelivery.update({ where: { id: delivery.id }, data: { state: "CANCELLED", ciphertext: null, supersededAt: now } });
    await queueEmail(tx, { kind: "reviewChanged", to: member.user.email, locale: member.user.preferredLocale ?? "et" }, notice.id, member.user.id);
  }
}

async function readReview(tx: Prisma.TransactionClient, auditScope: Prisma.AuditLogWhereInput, noticeScope: Prisma.ReviewNoticeWhereInput) {
  const history = await tx.auditLog.findMany({ where: auditScope,
    select: { action: true, metadata: true, createdAt: true }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] });
  const notices = await tx.reviewNotice.findMany({ where: noticeScope, select: { id: true, revision: true, axis: true, mode: true, createdAt: true,
    deliveries: { where: { supersededAt: null }, select: { state: true, attempts: true, expiresAt: true, reviewRecipientId: true } } }, orderBy: [{ createdAt: "desc" }, { id: "desc" }] });
  const now = new Date();
  return StudioReviewSchema.parse({ history: history.map(row => { const metadata = AuditMetadataSchema.parse(row.metadata); return {
    action: row.action, createdAt: row.createdAt.toISOString(), revision: metadata.revision ?? null,
    fromStatus: metadata.fromStatus ?? null, toStatus: metadata.toStatus ?? null, reason: metadata.reasonCode ?? null,
  }; }), notifications: notices.map(row => ({ id: row.id, revision: row.revision, axis: row.axis, createdAt: row.createdAt.toISOString(),
    retryable: config.email.provider === "resend" && row.mode === "QUEUED" && row.deliveries.some(d => expiredDelivery(d, now))
      && row.deliveries.filter(d => expiredDelivery(d, now)).every(d => d.reviewRecipientId !== null),
    state: row.mode !== "QUEUED" ? row.mode : row.deliveries.some(d => expiredDelivery(d, now)) ? "EXPIRED"
      : row.deliveries.length && row.deliveries.every(d => d.state === "ACCEPTED") ? "ACCEPTED"
      : row.deliveries.some(d => d.attempts > 0) ? "RETRYING" : "QUEUED",
  })) });
}

export async function readApplicationReview(tx: Prisma.TransactionClient, eventId: string, studioId: string, registrationId: string) {
  const review = await readReview(tx, { eventId, studioId, action: { in: ["STUDIO_APPROVAL_CHANGED", "REGISTRATION_APPROVAL_CHANGED",
    "REGISTRATION_CORRECTED", "REGISTRATION_CANCELLED", "REGISTRATION_REAPPLIED", "REGISTRATION_CREATED"] } }, { registrationId });
  const estimates = await tx.applicationEstimateRevision.findMany({ where: { registrationId }, orderBy: { revision: "desc" } });
  return ApplicationReviewSchema.parse({ ...review, estimates: estimates.map(serializeEstimate) });
}

export function readStudioReview(tx: Prisma.TransactionClient, studioId: string) {
  return readReview(tx, { studioId, eventId: null, targetType: "STUDIO", targetId: studioId,
    action: { in: ["STUDIO_APPROVAL_CHANGED", "STUDIO_PROFILE_UPDATED", "STUDIO_ARCHIVED"] } }, { studioId });
}
