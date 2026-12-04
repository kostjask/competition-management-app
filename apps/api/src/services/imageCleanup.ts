import type { Prisma, PrismaClient } from "@prisma/client";
import { ConflictError } from "../errors";
import { writeLog } from "../observability/log";
import { canonicalImageName } from "./rasterImage";
import { getStorageProvider } from "./storage";

const retryIntervalMs = 60_000;
const stagingLifetimeMs = 60 * retryIntervalMs;

function isManagedImageKey(key: string) {
  const [resource, name, extra] = key.split("/");
  return extra === undefined && name !== undefined && canonicalImageName.test(name) &&
    ["events", "users", "studios", "dancers"].includes(resource ?? "");
}

export async function queueOperationalImageCleanup(db: Prisma.TransactionClient, key: string) {
  if (!isManagedImageKey(key)) return;
  await db.operationalImageCleanup.upsert({ where: { key }, create: { key }, update: { dueAt: new Date() } });
}

export async function reserveOperationalImage(db: PrismaClient, key: string) {
  const storage = getStorageProvider();
  await storage.prepareUpload(key);
  const dueAt = new Date(Date.now() + stagingLifetimeMs);
  try {
    await db.operationalImageCleanup.create({ data: { key, dueAt } });
  } catch (error) {
    await storage.discardUpload(key).catch(logCleanupFailure);
    throw error;
  }
  return dueAt;
}

export async function consumeOperationalImage(db: Prisma.TransactionClient, key: string, dueAt: Date) {
  const consumed = await db.operationalImageCleanup.deleteMany({ where: { key, dueAt: { equals: dueAt, gt: new Date() } } });
  if (!consumed.count) throw new ConflictError("Image upload expired", undefined, "concurrentChange");
}

export async function abandonOperationalImage(db: PrismaClient, key: string, dueAt: Date) {
  const now = new Date();
  try {
    // An ambiguous commit can already have consumed the reservation. Only an
    // intact reservation permits compensation, through the same cleanup guard.
    const due = await db.operationalImageCleanup.updateMany({ where: { key, dueAt }, data: { dueAt: now } });
    if (due.count) await cleanImage(db, key, now, now);
  } catch {
    logCleanupFailure();
  }
}

async function hasImageReference(db: PrismaClient, key: string) {
  const owners = await Promise.all([
    db.event.findFirst({ where: { imagePath: key }, select: { id: true } }),
    db.user.findFirst({ where: { photoPath: key }, select: { id: true } }),
    db.studio.findFirst({ where: { logoPath: key }, select: { id: true } }),
    db.dancer.findFirst({ where: { photoPath: key }, select: { id: true } }),
  ]);
  return owners.some(owner => owner !== null);
}

function logCleanupFailure() {
  writeLog("warn", { event: "runtime_failure", component: "image_cleanup" });
}

async function cleanImage(db: PrismaClient, key: string, dueAt: Date, now: Date) {
  const retryAt = new Date(now.getTime() + retryIntervalMs);
  const claim = await db.operationalImageCleanup.updateMany({ where: { key, dueAt }, data: { dueAt: retryAt } });
  if (!claim.count) return;

  try {
    if (isManagedImageKey(key)) {
      const storage = getStorageProvider();
      // Remove the source before checking/deleting the final name. This fences
      // a delayed link and makes the exact staging reservation unusable.
      await storage.discardUpload(key);
      if (!await hasImageReference(db, key)) await storage.deleteFile(key);
    }
    await db.operationalImageCleanup.deleteMany({ where: { key, dueAt: retryAt } });
  } catch {
    logCleanupFailure();
  }
}

export async function cleanupOperationalImages(db: PrismaClient, now = new Date()) {
  const jobs = await db.operationalImageCleanup.findMany({ where: { dueAt: { lte: now } },
    orderBy: [{ dueAt: "asc" }, { key: "asc" }], take: 30 });
  for (const { key, dueAt } of jobs) await cleanImage(db, key, dueAt, now);
}

export function startOperationalImageCleanup(db: PrismaClient) {
  let running = false;
  const timer = setInterval(() => {
    if (running) return;
    running = true;
    void cleanupOperationalImages(db)
      .catch(logCleanupFailure)
      .finally(() => { running = false; });
  }, retryIntervalMs);
  timer.unref();
  return () => clearInterval(timer);
}
