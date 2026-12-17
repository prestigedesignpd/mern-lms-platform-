import { z } from "zod";

export const createCourseSchema = {
  body: z.object({
    title: z.string().trim().min(3).max(180),
    subtitle: z.string().trim().max(260).optional(),
    description: z.string().trim().min(10),
    categoryId: z.string().trim().min(1),
    level: z
      .enum(["Beginner", "Intermediate", "Advanced"])
      .default("Beginner"),
    price: z.coerce.number().min(0).default(0),
    currency: z.string().trim().toUpperCase().default("USD"),
    thumbnailUrl: z.string().trim().url().optional(),
    thumbnailFileId: z.string().trim().optional(),
    language: z.string().trim().default("English"),
    highlights: z.array(z.string().trim().min(1).max(240)).max(15).optional(),
    requirements: z.array(z.string().trim().min(1).max(240)).max(15).optional(),
    targetAudience: z
      .array(z.string().trim().min(1).max(240))
      .max(15)
      .optional(),
  }),
};

export const updateCourseSchema = {
  body: createCourseSchema.body.partial(),
};

export const coursesQuerySchema = {
  query: z.object({
    search: z.string().trim().optional(),
    category: z.string().trim().optional(),
    level: z.enum(["Beginner", "Intermediate", "Advanced"]).optional(),
    price: z.enum(["all", "free", "paid"]).optional(),
    sort: z
      .enum(["popular", "newest", "rating", "price-asc", "price-desc"])
      .optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  }),
};
