import type { EventStage, Prisma } from "@prisma/client";
import { PerformanceSnapshotSchema, type PerformanceRevision } from "@dance/schemas";
import { isTerminalEvent } from "../utils/stageChecks";

type PerformanceOwner = {
  id: string;
  revision: number;
  studioId: string;
  eventId: string;
  registrationId: string;
  deletedAt: Date | null;
};
export type PerformanceCapture = Pick<PerformanceRevision, "capturedAt" | "snapshot">;

export async function readPerformanceCaptures(db: Prisma.TransactionClient, stage: EventStage, performances: readonly PerformanceOwner[]) {
  const protectedRows = new Map(performances.filter(row => row.deletedAt !== null || isTerminalEvent(stage)).map(row => [row.id, row]));
  // Absent means live. Null means captured evidence is required and unavailable.
  const captures = new Map<string, PerformanceCapture | null>();
  for (const id of protectedRows.keys()) captures.set(id, null);
  if (!protectedRows.size) return captures;
  const revisions = await db.performanceRevision.findMany({
    where: { OR: [...protectedRows.values()].map(({ id, revision }) => ({ performanceId: id, revision })) },
    select: { performanceId: true, revision: true, snapshot: true, capturedAt: true },
  });
  for (const row of revisions) {
    const owner = protectedRows.get(row.performanceId);
    const parsed = PerformanceSnapshotSchema.safeParse(row.snapshot);
    if (!owner || row.revision !== owner.revision || !parsed.success) continue;
    const snapshot = parsed.data;
    if (snapshot.eventId !== owner.eventId || snapshot.studioId !== owner.studioId || snapshot.registrationId !== owner.registrationId ||
      snapshot.archived !== (owner.deletedAt !== null)) continue;
    captures.set(owner.id, { snapshot, capturedAt: row.capturedAt.toISOString() });
  }
  return captures;
}

export function performanceDisplayIdentity(
  performance: { id: string; title: string | null; studio: { name: string } },
  captures: Awaited<ReturnType<typeof readPerformanceCaptures>>,
) {
  const capture = captures.get(performance.id);
  if (capture === undefined) return { title: performance.title, studioName: performance.studio.name };
  return { title: capture ? capture.snapshot.title : performance.title, studioName: capture?.snapshot.studioName ?? null };
}
