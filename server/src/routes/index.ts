import { Router } from "express";
import mongoose from "mongoose";

import { adminRouter } from "./admin.routes";
import { analyticsRouter } from "./analytics.routes";
import { authRouter } from "./auth.routes";
import { certificateRouter } from "./certificate.routes";
import { courseRouter } from "./course.routes";
import { enrollmentRouter } from "./enrollment.routes";
import { lessonRouter } from "./lesson.routes";
import { messageRouter } from "./message.routes";
import { notificationRouter } from "./notification.routes";
import { paymentRouter } from "./payment.routes";
import { progressRouter } from "./progress.routes";
import { publicRouter } from "./public.routes";
import { reviewRouter } from "./review.routes";
import { uploadRouter } from "./upload.routes";
import { userRouter } from "./user.routes";
import { withdrawalRouter } from "./withdrawal.routes";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    message: dbReady ? "API is healthy" : "Database not connected",
    data: {
      uptimeSeconds: Math.round(process.uptime()),
      database: dbReady ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    },
  });
});

apiRouter.use("/", publicRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/courses", courseRouter);
apiRouter.use("/lessons", lessonRouter);
apiRouter.use("/enrollments", enrollmentRouter);
apiRouter.use("/progress", progressRouter);
apiRouter.use("/certificates", certificateRouter);
apiRouter.use("/reviews", reviewRouter);
apiRouter.use("/uploads", uploadRouter);
apiRouter.use("/payments", paymentRouter);
apiRouter.use("/withdrawals", withdrawalRouter);
apiRouter.use("/analytics", analyticsRouter);
apiRouter.use("/notifications", notificationRouter);
apiRouter.use("/messages", messageRouter);
apiRouter.use("/admin", adminRouter);
