import type { NextFunction, Request, Response } from "express";

import { MESSAGES } from "../constants/messages";
import { User } from "../models/User.model";
import { ApiError } from "../utils/ApiError";
import { verifyAuthToken } from "../utils/generateToken";

export const AUTH_COOKIE_NAME = "lms_token";

function extractToken(req: Request): string | null {
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export async function protect(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      throw new ApiError(401, MESSAGES.AUTH.UNAUTHORIZED);
    }

    const decoded = verifyAuthToken(token);
    const user = await User.findById(decoded.sub);
    if (!user) {
      throw new ApiError(401, MESSAGES.AUTH.UNAUTHORIZED);
    }
    if (user.status === "suspended") {
      throw new ApiError(403, MESSAGES.AUTH.ACCOUNT_SUSPENDED);
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      isVerified: user.isVerified,
      ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
    };

    next();
  } catch (error) {
    next(error);
  }
}

export async function optionalProtect(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      next();
      return;
    }
    const decoded = verifyAuthToken(token);
    const user = await User.findById(decoded.sub);
    if (user && user.status === "active") {
      req.user = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        isVerified: user.isVerified,
        ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
      };
    }
  } catch {
    // Ignore invalid/expired token for optional public routes
  }
  next();
}
