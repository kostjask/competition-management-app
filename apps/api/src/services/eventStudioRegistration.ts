import type { Prisma } from "@prisma/client";

// Keep the legacy event agreement until the retained registration audit and cutover.
export function eventStudioRegistrationWhere(eventId: string) {
  return { eventId, studio: { eventId, deletedAt: null } };
}

export function findEventStudioRegistration(db: Prisma.TransactionClient, eventId: string, studioId: string, userId: string) {
  return db.studioEventRegistration.findUnique({
    where: { studioId_eventId: { studioId, eventId }, ...eventStudioRegistrationWhere(eventId) },
    include: { event: true, studio: { select: {
      name: true, approvalStatus: true, representatives: { where: { active: true, userId }, select: { userId: true } },
    } } },
  });
}
