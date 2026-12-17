import type { Request, Response } from "express";

import { userService } from "../services/user.service";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required.");
  }
  const user = await userService.getProfile(req.user.id);
  res.status(200).json({ user });
});

export const updateMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required.");
  }
  const user = await userService.updateProfile(req.user.id, req.body);
  res.status(200).json({ user });
});

export const changeMyPassword = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, "Authentication required.");
    }
    const { currentPassword, newPassword } = req.body as {
      currentPassword: string;
      newPassword: string;
    };
    const result = await userService.changePassword(
      req.user.id,
      currentPassword,
      newPassword
    );
    res.status(200).json(result);
  }
);

export const updateNotificationPreferences = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, "Authentication required.");
    }
    const preferences = await userService.updateNotificationPreferences(
      req.user.id,
      req.body
    );
    res.status(200).json(preferences);
  }
);

export const getWishlist = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, "Authentication required.");
  const items = await userService.getWishlist(req.user.id);
  res.status(200).json({ items });
});

export const addToWishlist = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const result = await userService.addToWishlist(
      req.user.id,
      String(req.params.courseId ?? "")
    );
    res.status(200).json(result);
  }
);

export const removeFromWishlist = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const result = await userService.removeFromWishlist(
      req.user.id,
      String(req.params.courseId ?? "")
    );
    res.status(200).json(result);
  }
);
