import type { Prisma } from "@prisma/client";
import { DANCE_EXPRESS_SLUG, HomepageEditionSchema, type SelectHomepageEdition } from "@dance/schemas";
import { ConflictError, NotFoundError } from "../errors";
import type { AuthContext } from "../middleware/auth";
import { appendAudit } from "./audit";

const homepageFestivalSelect = {
  id: true,
  homepageEditionId: true,
  homepageEditionRevision: true,
  editions: {
    where: { archivedAt: null, document: { kind: "FESTIVAL_EDITION", publishedRevisionId: { not: null } } },
    orderBy: { slug: "desc" },
    select: { id: true, slug: true, archivedAt: true, document: { select: { publishedRevisionId: true } } },
  },
} satisfies Prisma.FestivalSelect;

type HomepageFestival = Prisma.FestivalGetPayload<{ select: typeof homepageFestivalSelect }>;

function readFestival(db: Prisma.TransactionClient) {
  return db.festival.findUnique({ where: { slug: DANCE_EXPRESS_SLUG, archivedAt: null }, select: homepageFestivalSelect });
}

function projectHomepageEdition(festival: HomepageFestival | null) {
  const editions = festival?.editions.flatMap(edition => !edition.archivedAt && edition.document?.publishedRevisionId ? [{
    id: edition.id, slug: edition.slug, publishedRevisionId: edition.document.publishedRevisionId,
  }] : []) ?? [];
  return HomepageEditionSchema.parse({ revision: festival?.homepageEditionRevision ?? 0, selectedEditionId: festival?.homepageEditionId ?? null, editions });
}

export async function readHomepageEdition(db: Prisma.TransactionClient) {
  return projectHomepageEdition(await readFestival(db));
}

export async function selectHomepageEdition(db: Prisma.TransactionClient, auth: AuthContext, body: SelectHomepageEdition) {
  const festival = await readFestival(db);
  if (!festival) throw new NotFoundError("Dance Express");
  const { selection, expectedRevision } = body;
  const editionId = selection?.editionId ?? null;
  const current = projectHomepageEdition(festival);
  if (selection && !current.editions.some(edition => edition.id === selection.editionId && edition.publishedRevisionId === selection.publishedRevisionId)) {
    throw new ConflictError("Choose a current published Dance Express edition", undefined, "concurrentChange");
  }
  if (current.selectedEditionId === editionId && (current.revision === expectedRevision || current.revision === expectedRevision + 1)) return current;
  if (current.revision !== expectedRevision) throw new ConflictError("Homepage edition changed", undefined, "concurrentChange");
  const saved = await db.festival.update({
    where: { id: festival.id, homepageEditionRevision: expectedRevision },
    data: { homepageEditionId: editionId, homepageEditionRevision: { increment: 1 } },
    select: homepageFestivalSelect,
  });
  await appendAudit(db, {
    action: "HOMEPAGE_EDITION_CHANGED", actor: { kind: "USER", userId: auth.userId },
    targetType: "FESTIVAL", targetId: festival.id,
    metadata: { revision: saved.homepageEditionRevision, previousEditionId: current.selectedEditionId, selectedEditionId: editionId },
  });
  return projectHomepageEdition(saved);
}
