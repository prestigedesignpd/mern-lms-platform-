import { z } from "zod";

export const checkoutCardSchema = z.object({
  paymentMethod: z.enum(["card", "bank", "ussd"]),
  cardNumber: z.string().optional(),
  expiryDate: z.string().optional(),
  cvv: z.string().optional(),
  cardholderName: z.string().optional(),
  promoCode: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.paymentMethod === "card") {
    const digits = (data.cardNumber ?? "").replace(/\s+/g, "");
    if (!/^\d{13,19}$/.test(digits)) {
      ctx.addIssue({
        code: "custom",
        path: ["cardNumber"],
        message: "Enter a valid 13–19 digit card number",
      });
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test((data.expiryDate ?? "").trim())) {
      ctx.addIssue({
        code: "custom",
        path: ["expiryDate"],
        message: "Use MM/YY format",
      });
    }
    if (!/^\d{3,4}$/.test((data.cvv ?? "").trim())) {
      ctx.addIssue({
        code: "custom",
        path: ["cvv"],
        message: "Enter 3 or 4 digit CVV",
      });
    }
    if ((data.cardholderName ?? "").trim().length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["cardholderName"],
        message: "Cardholder name is required",
      });
    }
  }
});

export type CheckoutFormValues = z.infer<typeof checkoutCardSchema>;
