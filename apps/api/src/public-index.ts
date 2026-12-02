import "dotenv/config";
import { publicServerConfig } from "./config/public";
import { createPublicApp } from "./publicApp";
import { prisma } from "./db/prisma";
import { writeLog } from "./observability/log";

// Deliberately opt-in and loopback-bound. This is not production ingress wiring.
const options = publicServerConfig();
const server = createPublicApp(prisma, options).listen(options.port, "127.0.0.1", () => {
  writeLog("info", { event: "server_listening", surface: options.surface, port: options.port });
});
async function close() { server.closeAllConnections(); server.close(); await prisma.$disconnect(); }
process.on("SIGTERM", () => { void close(); });
process.on("SIGINT", () => { void close(); });
