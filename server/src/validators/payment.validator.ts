import { z } from "zod";

export const initializePaymentSchema = {
  body: z.object({
    courseId: z.string().trim().min(1, "Course ID is required"),
  }),
};

export const verifyPaymentSchema = {
  params: z.object({
    reference: z.string().trim().min(1, "Payment reference is required"),
  }),
};
