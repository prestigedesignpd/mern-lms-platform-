import type { Request, Response } from "express";

import { reviewService } from "../services/review.service";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const listCourseReviews = asyncHandler(
  async (req: Request, res: Response) => {
    const courseId = String(req.params.courseId ?? "");
    const items = await reviewService.listCourseReviews(courseId);
    res.status(200).json({ items });
  }
);

export const addCourseReview = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const courseId = String(req.params.courseId ?? "");
    const review = await reviewService.addOrUpdateReview(
      req.user.id,
      courseId,
      req.body
    );
    res.status(201).json(review);
  }
);
