import crypto from "node:crypto";
import jwt, { type SignOptions } from "jsonwebtoken";

import { env } from "../config/env";
import type { JwtTokenPayload } from "../types/auth.types";

export function signAuthToken(payload: JwtTokenPayload): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function verifyAuthToken(token: string): JwtTokenPayload {
  return jwt.verify(token, env.JWT_SECRET) as JwtTokenPayload;
}

export function generateRandomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}
