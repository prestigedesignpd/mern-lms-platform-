import { Router } from "express";

import { ROLES } from "../constants/roles";
import {
  getEducatorAnalytics,
  getEducatorStudents,
} from "../controllers/analytics.controller";
import { protect } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";

export const analyticsRouter = Router();

analyticsRouter.use(protect, authorize(ROLES.EDUCATOR, ROLES.ADMIN));
analyticsRouter.get("/educator", getEducatorAnalytics);
analyticsRouter.get("/educator/students", getEducatorStudents);
