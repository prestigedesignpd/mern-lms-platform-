import { z } from "zod";

export const createWithdrawalSchema = {
  body: z.object({
    amount: z.coerce.number().min(1, "Amount must be at least 1"),
    method: z.enum(["bank_transfer", "paypal"]),
    accountDetails: z.string().trim().min(4).max(300),
  }),
};
