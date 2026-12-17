import { Router } from "express";

import {
  getCourseProgress,
  updateLessonProgress,
} from "../controllers/progress.controller";
import { protect } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { updateProgressSchema } from "../validators/lesson.validator";

export const progressRouter = Router();

progressRouter.use(protect);
progressRouter.get("/:courseId", getCourseProgress);
progressRouter.post("/", validate(updateProgressSchema), updateLessonProgress);
