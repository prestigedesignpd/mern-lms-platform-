import type { CorsOptions } from "cors";

import { env } from "./env";
import { ApiError } from "../utils/ApiError";

const allowedOrigins = new Set(
  env.CLIENT_URL.split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean)
);

export const corsOptions: CorsOptions = {
  origin(origin, callback) {
    const normalized = origin?.replace(/\/+$/, "");
    if (!normalized || allowedOrigins.has(normalized)) {
      callback(null, true);
      return;
    }
    callback(new ApiError(403, `Origin ${origin} is not allowed by CORS`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "x-paystack-signature"],
};
