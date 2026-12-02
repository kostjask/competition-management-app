import "dotenv/config";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { publicServerConfig } from "./config/public";
import { createPublicApp } from "./publicApp";
import { prisma } from "./db/prisma";
import { initializeMusicStorage, startMusicCleanup } from "./services/musicStorage";
import { writeLog } from "./observability/log";

// Explicit loopback rehearsal; the ordinary API/public entry points stay separate.
const options = publicServerConfig();
if (options.surface !== "festival") throw new Error("Workspace rehearsal requires PUBLIC_SURFACE=festival");
const directory = resolve(__dirname, "../../web/dist");
if (!["index.html", "identity-link.js"].every(file => existsSync(resolve(directory, file)))) throw new Error("Build the web workspace before starting the rehearsal");
void initializeMusicStorage().then(start).catch(() => { writeLog("error", { event: "runtime_failure", component: "music_storage" }); process.exitCode = 1; void prisma.$disconnect(); });
function start() {
const stopMusicCleanup = startMusicCleanup(prisma);
const server = createPublicApp(prisma, options, directory).listen(options.port, "127.0.0.1", () => {
  writeLog("info", { event: "server_listening", surface: "workspace", port: options.port });
});
async function close() { stopMusicCleanup(); server.closeAllConnections(); server.close(); await prisma.$disconnect(); }
process.on("SIGTERM", () => { void close(); });
process.on("SIGINT", () => { void close(); });
}
