import { Router } from "express";

import {
  addCourseReview,
  listCourseReviews,
} from "../controllers/review.controller";
import { protect } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { createReviewSchema } from "../validators/review.validator";

export const reviewRouter = Router();

reviewRouter.get("/:courseId", listCourseReviews);
reviewRouter.post(
  "/:courseId",
  protect,
  validate(createReviewSchema),
  addCourseReview
);
