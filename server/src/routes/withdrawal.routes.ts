import { Router } from "express";

import { ROLES } from "../constants/roles";
import {
  listMyWithdrawals,
  requestWithdrawal,
} from "../controllers/withdrawal.controller";
import { protect } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";
import { validate } from "../middleware/validate.middleware";
import { createWithdrawalSchema } from "../validators/withdrawal.validator";

export const withdrawalRouter = Router();

withdrawalRouter.use(protect, authorize(ROLES.EDUCATOR));

withdrawalRouter.get("/", listMyWithdrawals);
withdrawalRouter.post(
  "/",
  validate(createWithdrawalSchema),
  requestWithdrawal
);
