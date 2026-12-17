import type { Request, Response } from "express";

import { analyticsService } from "../services/analytics.service";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const getEducatorAnalytics = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const result = await analyticsService.getEducatorAnalytics(req.user.id);
    res.status(200).json(result);
  }
);

export const getEducatorStudents = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const items = await analyticsService.getEducatorStudents(req.user.id);
    res.status(200).json({ items });
  }
);
