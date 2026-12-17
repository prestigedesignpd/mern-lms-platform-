import mongoose from "mongoose";

import { env } from "./env";
import { logger } from "../utils/logger";

let listenersRegistered = false;
let connectionPromise: Promise<void> | null = null;

function registerConnectionListeners(): void {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on("disconnected", () => {
    logger.warn("[DB] MongoDB disconnected");
  });

  mongoose.connection.on("reconnected", () => {
    logger.info("[DB] MongoDB reconnected");
  });

  mongoose.connection.on("error", (err: Error) => {
    logger.error({ err }, "[DB] MongoDB connection error");
  });
}

export async function connectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  mongoose.set("strictQuery", true);

  connectionPromise = (async () => {
    try {
      await mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 8000,
      });
      registerConnectionListeners();
      logger.info("[DB] Connected to MongoDB (primary SRV URI)");
    } catch (primaryError) {
      if (!env.MONGODB_LEGACY_URI) {
        throw primaryError;
      }

      logger.info(
        "[DB] Primary SRV DNS unavailable on this network; connecting via legacy MongoDB URI..."
      );

      await mongoose.connect(env.MONGODB_LEGACY_URI, {
        serverSelectionTimeoutMS: 10000,
      });
      registerConnectionListeners();
      logger.info("[DB] Connected to MongoDB (legacy URI)");
    } finally {
      connectionPromise = null;
    }
  })();

  return connectionPromise;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info("[DB] MongoDB connection closed");
  }
}
