import type { Request, Response } from "express";

import { enrollmentService } from "../services/enrollment.service";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const getMyCourses = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const items = await enrollmentService.getMyCourses(req.user.id);
    res.status(200).json({ items });
  }
);

export const enrollFreeCourse = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const { courseId } = req.body as { courseId: string };
    const result = await enrollmentService.enrollFreeCourse(
      req.user.id,
      courseId
    );
    res.status(201).json(result);
  }
);
