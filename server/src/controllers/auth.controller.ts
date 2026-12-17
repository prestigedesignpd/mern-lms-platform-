import type { CookieOptions, Request, Response } from "express";

import { env } from "../config/env";
import { MESSAGES } from "../constants/messages";
import { AUTH_COOKIE_NAME } from "../middleware/auth.middleware";
import { authService } from "../services/auth.service";
import { asyncHandler } from "../utils/asyncHandler";

function getCookieOptions(rememberMe = false): CookieOptions {
  const isProd = env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
    maxAge: rememberMe
      ? 30 * 24 * 60 * 60 * 1000
      : 7 * 24 * 60 * 60 * 1000,
  };
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { user, token } = await authService.register(req.body);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions(false));
  res.status(201).json({
    user,
    message: MESSAGES.AUTH.REGISTERED,
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { rememberMe, ...credentials } = req.body as {
    email: string;
    password: string;
    rememberMe?: boolean;
  };
  const { user, token } = await authService.login(credentials);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions(Boolean(rememberMe)));
  res.status(200).json({
    user,
    message: MESSAGES.AUTH.LOGGED_IN,
  });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE_NAME, { path: "/" });
  res.status(200).json({ message: MESSAGES.AUTH.LOGGED_OUT });
});

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.verifyEmail(
    (req.body as { token: string }).token
  );
  res.status(200).json(result);
});

export const forgotPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await authService.forgotPassword(
      (req.body as { email: string }).email
    );
    res.status(200).json(result);
  }
);

export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const { token, password } = req.body as { token: string; password: string };
    const result = await authService.resetPassword(token, password);
    res.status(200).json(result);
  }
);
