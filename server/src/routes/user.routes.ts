import { Router } from "express";

import {
  addToWishlist,
  changeMyPassword,
  getMe,
  getWishlist,
  removeFromWishlist,
  updateMe,
  updateNotificationPreferences,
} from "../controllers/user.controller";
import { protect } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  changePasswordSchema,
  notificationPreferencesSchema,
  updateProfileSchema,
} from "../validators/user.validator";

export const userRouter = Router();

userRouter.use(protect);

userRouter.get("/me", getMe);
userRouter.patch("/me", validate(updateProfileSchema), updateMe);
userRouter.patch(
  "/me/password",
  validate(changePasswordSchema),
  changeMyPassword
);
userRouter.patch(
  "/me/notifications",
  validate(notificationPreferencesSchema),
  updateNotificationPreferences
);

userRouter.get("/me/wishlist", getWishlist);
userRouter.post("/me/wishlist/:courseId", addToWishlist);
userRouter.delete("/me/wishlist/:courseId", removeFromWishlist);
