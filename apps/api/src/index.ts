import "dotenv/config";
import { config } from "./config/env";
import { prisma } from "./db/prisma";
import { createApp } from "./app";
import { setStorageProvider } from "./services/storage";
import { LocalStorageService } from "./services/local-storage";
import { startEmailWorker } from "./services/emailQueue";
import { startContentCleanup } from "./services/contentStorage";
import { startOperationalImageCleanup } from "./services/imageCleanup";
import { initializeMusicStorage, startMusicCleanup } from "./services/musicStorage";
import { writeLog } from "./observability/log";

process.on("unhandledRejection", () => {
  writeLog("error", { event: "runtime_failure", component: "process" });
});

setStorageProvider(new LocalStorageService());
// Validate the private volume before accepting traffic.
void initializeMusicStorage().then(start).catch(() => { writeLog("error", { event: "runtime_failure", component: "music_storage" }); process.exitCode = 1; void prisma.$disconnect(); });
function start() {
const app = createApp(prisma);
const stopEmailWorker = startEmailWorker(prisma);
const stopContentCleanup = startContentCleanup(prisma);
const stopImageCleanup = startOperationalImageCleanup(prisma);
const stopMusicCleanup = startMusicCleanup(prisma);

process.on("SIGTERM", async () => {
  stopEmailWorker();
  stopContentCleanup();
  stopImageCleanup();
  stopMusicCleanup();
  await prisma.$disconnect();
  process.exit(0);
});

process.on("SIGINT", async () => {
  stopEmailWorker();
  stopContentCleanup();
  stopImageCleanup();
  stopMusicCleanup();
  await prisma.$disconnect();
  process.exit(0);
});


const PORT = config.server.port;
const HOST = config.server.host;

app.listen(PORT, HOST, () => {
  writeLog("info", { event: "server_listening", surface: "api", port: PORT, developmentAuth: config.dev.authBypass });
});
}
