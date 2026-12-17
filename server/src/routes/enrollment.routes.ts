import { Router } from "express";
import { z } from "zod";

import {
  enrollFreeCourse,
  getMyCourses,
} from "../controllers/enrollment.controller";
import { protect } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";

export const enrollmentRouter = Router();

enrollmentRouter.use(protect);

enrollmentRouter.get("/my-courses", getMyCourses);
enrollmentRouter.post(
  "/free",
  validate({ body: z.object({ courseId: z.string().trim().min(1) }) }),
  enrollFreeCourse
);
