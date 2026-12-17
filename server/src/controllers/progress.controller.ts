import type { Request, Response } from "express";

import { progressService } from "../services/progress.service";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const getCourseProgress = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const courseId = String(req.params.courseId ?? "");
    const result = await progressService.getCourseProgress(
      req.user.id,
      courseId
    );
    res.status(200).json(result);
  }
);

export const updateLessonProgress = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const result = await progressService.updateLessonProgress(
      req.user.id,
      req.body
    );
    res.status(200).json(result);
  }
);
