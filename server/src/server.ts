import type { Server } from "node:http";

import { createApp } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { env } from "./config/env";
import { startCertificateJobScheduler } from "./jobs/certificate.job";
import { logger } from "./utils/logger";

let server: Server | null = null;

async function startServer(): Promise<void> {
  logger.info(`[SERVER] Starting LMS API (${env.NODE_ENV})...`);
  await connectDatabase();

  const app = createApp();
  server = app.listen(env.PORT, () => {
    logger.info(
      `[SERVER] Live at http://localhost:${env.PORT} | Health: http://localhost:${env.PORT}/api/v1/health`
    );
    startCertificateJobScheduler();
    logger.info("[JOBS] Certificate auto-generation scheduler active");
  });
}

async function shutdown(signal: string): Promise<void> {
  logger.info(`[SERVER] Received ${signal}, shutting down gracefully...`);
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server?.close((err) => (err ? reject(err) : resolve()));
    });
  }
  await disconnectDatabase();
  process.exit(0);
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.on("unhandledRejection", (reason) => {
  logger.error({ err: reason instanceof Error ? reason : new Error(String(reason)) }, "[SERVER] Unhandled promise rejection");
  void shutdown("unhandledRejection");
});

startServer().catch((err) => {
  logger.fatal({ err }, "[SERVER] Failed to start");
  process.exit(1);
});
