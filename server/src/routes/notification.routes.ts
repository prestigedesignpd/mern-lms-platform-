import { Router } from "express";

import {
  listNotifications,
  markAllNotificationsRead,
} from "../controllers/notification.controller";
import { protect } from "../middleware/auth.middleware";

export const notificationRouter = Router();

notificationRouter.use(protect);
notificationRouter.get("/", listNotifications);
notificationRouter.patch("/read-all", markAllNotificationsRead);
