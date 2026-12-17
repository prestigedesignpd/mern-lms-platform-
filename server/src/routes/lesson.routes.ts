import { Router } from "express";

import { ROLES } from "../constants/roles";
import {
  createLesson,
  createSection,
  deleteLesson,
  deleteSection,
  getLessonPlayback,
  getLessonQuiz,
  submitLessonQuiz,
  updateLesson,
  updateSection,
  upsertLessonQuiz,
} from "../controllers/lesson.controller";
import { optionalProtect, protect } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createLessonSchema,
  createSectionSchema,
  submitQuizSchema,
  upsertQuizSchema,
} from "../validators/lesson.validator";

export const lessonRouter = Router();

lessonRouter.post(
  "/sections",
  protect,
  authorize(ROLES.EDUCATOR, ROLES.ADMIN),
  validate(createSectionSchema),
  createSection
);
lessonRouter.patch(
  "/sections/:id",
  protect,
  authorize(ROLES.EDUCATOR, ROLES.ADMIN),
  updateSection
);
lessonRouter.delete(
  "/sections/:id",
  protect,
  authorize(ROLES.EDUCATOR, ROLES.ADMIN),
  deleteSection
);

lessonRouter.post(
  "/",
  protect,
  authorize(ROLES.EDUCATOR, ROLES.ADMIN),
  validate(createLessonSchema),
  createLesson
);
lessonRouter.patch(
  "/:id",
  protect,
  authorize(ROLES.EDUCATOR, ROLES.ADMIN),
  updateLesson
);
lessonRouter.delete(
  "/:id",
  protect,
  authorize(ROLES.EDUCATOR, ROLES.ADMIN),
  deleteLesson
);

lessonRouter.get("/:id/playback", optionalProtect, getLessonPlayback);

lessonRouter.put(
  "/:id/quiz",
  protect,
  authorize(ROLES.EDUCATOR, ROLES.ADMIN),
  validate(upsertQuizSchema),
  upsertLessonQuiz
);
lessonRouter.get("/:id/quiz", protect, getLessonQuiz);
lessonRouter.post(
  "/:id/quiz/submit",
  protect,
  validate(submitQuizSchema),
  submitLessonQuiz
);
