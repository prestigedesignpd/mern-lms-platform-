import { Writable } from "node:stream";
import pino from "pino";

import { env } from "../config/env";

const LEVEL_LABELS: Record<number, string> = {
  10: "TRACE",
  20: "DEBUG",
  30: "INFO ",
  40: "WARN ",
  50: "ERROR",
  60: "FATAL",
};

const devPrettyStream = new Writable({
  write(chunk, _encoding, callback) {
    try {
      const parsed = JSON.parse(chunk.toString()) as {
        level?: number;
        time?: number;
        msg?: string;
        req?: { method?: string; url?: string };
        res?: { statusCode?: number };
        responseTime?: number;
        err?: { message?: string };
      };

      const time = new Date(parsed.time ?? Date.now())
        .toTimeString()
        .slice(0, 8);
      const level = LEVEL_LABELS[parsed.level ?? 30] ?? "INFO ";

      if (parsed.req?.method && parsed.req?.url) {
        const status = parsed.res?.statusCode ?? "";
        const ms =
          parsed.responseTime !== undefined
            ? ` (${Math.round(parsed.responseTime)}ms)`
            : "";
        process.stdout.write(
          `[${time}] ${level} [HTTP] ${parsed.req.method} ${parsed.req.url} -> ${status}${ms}\n`
        );
      } else {
        const errSuffix = parsed.err?.message ? ` — ${parsed.err.message}` : "";
        process.stdout.write(
          `[${time}] ${level} ${parsed.msg ?? ""}${errSuffix}\n`
        );
      }
    } catch {
      process.stdout.write(chunk);
    }
    callback();
  },
});

export const logger = pino(
  {
    level: env.NODE_ENV === "production" ? "info" : "info",
    redact: {
      paths: [
        "req.headers.authorization",
        "req.headers.cookie",
        "*.password",
        "*.passwordHash",
        "*.token",
        "*.secret",
      ],
      censor: "[REDACTED]",
    },
  },
  env.NODE_ENV === "development" ? devPrettyStream : undefined
);
