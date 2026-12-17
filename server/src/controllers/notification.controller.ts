import type { Request, Response } from "express";

import { notificationService } from "../services/notification.service";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const listNotifications = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const result = await notificationService.listUserNotifications(req.user.id);
    res.status(200).json(result);
  }
);

export const markAllNotificationsRead = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const result = await notificationService.markAllUserNotificationsRead(
      req.user.id
    );
    res.status(200).json(result);
  }
);
