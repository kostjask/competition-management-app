import type { Prisma } from "@prisma/client";
import { DANCE_EXPRESS_SLUG, WorkspaceEditionSchema, type SelectWorkspaceEdition, type WorkspaceLanding, type WorkspaceLandingRole } from "@dance/schemas";
import { ConflictError, NotFoundError } from "../errors";
import type { AuthContext } from "../middleware/auth";
import { appendAudit } from "./audit";
import { applicationWindowOpen } from "./registrationPolicy";
import { activeScoringJudge } from "./scoring";

const danceExpress = { slug: DANCE_EXPRESS_SLUG, archivedAt: null } satisfies Prisma.FestivalWhereUniqueInput;
const festivalSelect = {
  id: true,
  workspaceEditionId: true,
  workspaceEditionRevision: true,
  editions: {
    where: { archivedAt: null, eventId: { not: null } },
    orderBy: [{ event: { startsAt: "desc" } }, { slug: "asc" }],
    select: { id: true, slug: true, event: { select: { id: true, name: true } } },
  },
} satisfies Prisma.FestivalSelect;

type WorkspaceFestival = Prisma.FestivalGetPayload<{ select: typeof festivalSelect }>;

function readFestival(db: Prisma.TransactionClient) {
  return db.festival.findUnique({ where: danceExpress, select: festivalSelect });
}

function projectWorkspaceEdition(festival: WorkspaceFestival | null) {
  const editions = festival?.editions.flatMap(edition => edition.event ? [{
    id: edition.id, slug: edition.slug, eventId: edition.event.id, eventName: edition.event.name,
  }] : []) ?? [];
  return WorkspaceEditionSchema.parse({
    revision: festival?.workspaceEditionRevision ?? 0,
    selectedEditionId: editions.find(edition => edition.id === festival?.workspaceEditionId)?.id ?? null,
    editions,
  });
}

export async function readWorkspaceEdition(db: Prisma.TransactionClient) {
  return projectWorkspaceEdition(await readFestival(db));
}

export async function readWorkspaceLanding(db: Prisma.TransactionClient, userId: string, role: WorkspaceLandingRole): Promise<WorkspaceLanding> {
  const festival = await db.festival.findUnique({
    where: danceExpress,
    select: { workspaceEdition: { select: { archivedAt: true, event: { select: {
      id: true, name: true, stage: true, registrationDeadline: true,
    } } } } },
  });
  const edition = festival?.workspaceEdition;
  if (!edition?.event || edition.archivedAt) return { kind: "noEdition" };
  const { event } = edition;
  if (role === "studio") return { kind: role, eventId: event.id, eventName: event.name, canApply: applicationWindowOpen(event, new Date()) };
  if (role === "judge") {
    const judge = await db.judge.findFirst({ where: { userId, eventId: event.id, ...activeScoringJudge(event.id) }, select: { id: true } });
    return judge ? { kind: role, eventId: event.id } : { kind: "noAssignment" };
  }
  const session = await db.competitionSession.findFirst({
    where: { eventId: event.id, moderatorId: userId, moderator: { active: true, emailVerified: true, roles: { some: {
      eventId: event.id, removedAt: null, role: { key: "moderator", permissions: { some: { permission: { key: "stage.manage" } } } },
    } } } },
    orderBy: [{ startsAt: "asc" }, { id: "asc" }], select: { id: true },
  });
  return session ? { kind: role, eventId: event.id, sessionId: session.id } : { kind: "noAssignment" };
}

export async function selectWorkspaceEdition(db: Prisma.TransactionClient, auth: AuthContext, body: SelectWorkspaceEdition) {
  const festival = await readFestival(db);
  if (!festival) throw new NotFoundError("Dance Express");
  const { selection, expectedRevision } = body;
  const editionId = selection?.editionId ?? null;
  if (selection && !festival.editions.some(edition => edition.id === selection.editionId && edition.event?.id === selection.eventId)) {
    throw new ConflictError("Choose a linked Dance Express edition", undefined, "invalidConfiguration");
  }
  const revision = festival.workspaceEditionRevision;
  const previousEditionId = festival.workspaceEditionId;
  if (previousEditionId === editionId && (revision === expectedRevision || revision === expectedRevision + 1)) {
    return projectWorkspaceEdition(festival);
  }
  if (revision !== expectedRevision) throw new ConflictError("Workspace edition changed", undefined, "concurrentChange");

  const saved = await db.festival.update({
    where: { id: festival.id, workspaceEditionRevision: expectedRevision },
    data: { workspaceEditionId: editionId, workspaceEditionRevision: { increment: 1 } },
    select: festivalSelect,
  });
  await appendAudit(db, {
    action: "WORKSPACE_EDITION_CHANGED", actor: { kind: "USER", userId: auth.userId },
    targetType: "FESTIVAL", targetId: festival.id, eventId: selection?.eventId ?? null,
    metadata: { revision: saved.workspaceEditionRevision, previousEditionId, selectedEditionId: editionId },
  });
  return projectWorkspaceEdition(saved);
}
