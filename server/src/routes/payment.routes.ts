import { Router } from "express";

import {
  getPaymentHistory,
  initializePayment,
  paystackWebhook,
  verifyPayment,
} from "../controllers/payment.controller";
import { protect } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  initializePaymentSchema,
  verifyPaymentSchema,
} from "../validators/payment.validator";

export const paymentRouter = Router();

// Paystack server-to-server webhook (rawBody HMAC verified inside controller/service)
paymentRouter.post("/webhook", paystackWebhook);

paymentRouter.use(protect);
paymentRouter.post(
  "/initialize",
  validate(initializePaymentSchema),
  initializePayment
);
paymentRouter.get(
  "/verify/:reference",
  validate(verifyPaymentSchema),
  verifyPayment
);
paymentRouter.get("/history", getPaymentHistory);
