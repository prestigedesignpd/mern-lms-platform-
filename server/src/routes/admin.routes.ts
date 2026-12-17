import { Router } from "express";

import { ROLES } from "../constants/roles";
import {
  createCategory,
  deleteAdminCourse,
  deleteCategory,
  deleteUser,
  getAdminReports,
  getAdminSettings,
  getOverview,
  getUserById,
  listAdminCourses,
  listAdminNotifications,
  listAdminTransactions,
  listAdminWithdrawals,
  listCategories,
  listCourseApprovals,
  listUsers,
  markAllAdminNotificationsRead,
  reviewAdminWithdrawal,
  reviewCourseApproval,
  updateAdminSettings,
  updateCategory,
  updateUserStatus,
} from "../controllers/admin.controller";
import { protect } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createCategorySchema,
  reviewApprovalSchema,
  reviewWithdrawalSchema,
  updateSettingsSchema,
  updateUserStatusSchema,
} from "../validators/admin.validator";

export const adminRouter = Router();

adminRouter.use(protect, authorize(ROLES.ADMIN));

adminRouter.get("/overview", getOverview);
adminRouter.get("/users", listUsers);
adminRouter.get("/users/:id", getUserById);
adminRouter.patch(
  "/users/:id/status",
  validate(updateUserStatusSchema),
  updateUserStatus
);
adminRouter.delete("/users/:id", deleteUser);

adminRouter.get("/courses", listAdminCourses);
adminRouter.delete("/courses/:id", deleteAdminCourse);
adminRouter.get("/courses/approvals", listCourseApprovals);
adminRouter.patch(
  "/courses/:id/approval",
  validate(reviewApprovalSchema),
  reviewCourseApproval
);

adminRouter.get("/categories", listCategories);
adminRouter.post("/categories", validate(createCategorySchema), createCategory);
adminRouter.patch("/categories/:id", updateCategory);
adminRouter.delete("/categories/:id", deleteCategory);

adminRouter.get("/withdrawals", listAdminWithdrawals);
adminRouter.patch(
  "/withdrawals/:id",
  validate(reviewWithdrawalSchema),
  reviewAdminWithdrawal
);

adminRouter.get("/transactions", listAdminTransactions);
adminRouter.get("/notifications", listAdminNotifications);
adminRouter.patch("/notifications/read-all", markAllAdminNotificationsRead);

adminRouter.get("/reports", getAdminReports);
adminRouter.get("/settings", getAdminSettings);
adminRouter.put("/settings", validate(updateSettingsSchema), updateAdminSettings);
