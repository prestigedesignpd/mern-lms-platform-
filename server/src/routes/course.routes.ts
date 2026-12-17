import { Router } from "express";

import { ROLES } from "../constants/roles";
import {
  createCourse,
  deleteCourse,
  getCourseBySlug,
  listCourses,
  listEducatorCourses,
  submitCourseForReview,
  updateCourse,
} from "../controllers/course.controller";
import { optionalProtect, protect } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  coursesQuerySchema,
  createCourseSchema,
  updateCourseSchema,
} from "../validators/course.validator";

export const courseRouter = Router();

courseRouter.get("/", validate(coursesQuerySchema), listCourses);
courseRouter.get(
  "/educator/my-courses",
  protect,
  authorize(ROLES.EDUCATOR, ROLES.ADMIN),
  listEducatorCourses
);
courseRouter.get("/:slug", optionalProtect, getCourseBySlug);

courseRouter.post(
  "/",
  protect,
  authorize(ROLES.EDUCATOR, ROLES.ADMIN),
  validate(createCourseSchema),
  createCourse
);

courseRouter.patch(
  "/:id",
  protect,
  authorize(ROLES.EDUCATOR, ROLES.ADMIN),
  validate(updateCourseSchema),
  updateCourse
);

courseRouter.patch(
  "/:id/submit",
  protect,
  authorize(ROLES.EDUCATOR),
  submitCourseForReview
);

courseRouter.delete(
  "/:id",
  protect,
  authorize(ROLES.EDUCATOR, ROLES.ADMIN),
  deleteCourse
);
