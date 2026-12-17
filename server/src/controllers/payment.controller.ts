import type { Request, Response } from "express";

import { paymentService } from "../services/payment.service";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const initializePayment = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const { courseId } = req.body as { courseId: string };
    const result = await paymentService.initializePayment(
      req.user.id,
      courseId
    );
    res.status(200).json(result);
  }
);

export const verifyPayment = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const reference = String(req.params.reference ?? "");
    const result = await paymentService.verifyPayment(reference, req.user.id);
    res.status(200).json(result);
  }
);

export const paystackWebhook = asyncHandler(
  async (req: Request, res: Response) => {
    const signature = req.headers["x-paystack-signature"] as string | undefined;
    if (!paymentService.verifyWebhookSignature(req.rawBody, signature)) {
      throw new ApiError(401, "Invalid Paystack webhook signature.");
    }

    const result = await paymentService.handleWebhook(
      req.body as {
        event?: string;
        data?: { reference?: string; amount?: number };
      }
    );
    res.status(200).json(result);
  }
);

export const getPaymentHistory = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const items = await paymentService.getStudentPaymentHistory(req.user.id);
    res.status(200).json({ items });
  }
);
