import { z } from "zod";

export const createReviewSchema = {
  body: z.object({
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().min(5).max(1500),
  }),
};
