import { z } from "zod";

export const educatorCourseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(4, "Course title must be at least 4 characters")
    .max(120, "Course title is too long"),
  category: z.string().min(1, "Please select a category"),
  level: z.enum(["Beginner", "Intermediate", "Advanced"]),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(3000, "Description is too long"),
  status: z.enum(["Published", "Draft"]),
  price: z.number().min(0, "Price cannot be negative").max(10000),
  featured: z.boolean(),
  allowReviews: z.boolean(),
});

export type EducatorCourseFormValues = z.infer<typeof educatorCourseSchema>;

export const educatorLessonSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Lesson title must be at least 3 characters")
    .max(120, "Lesson title is too long"),
  type: z.enum(["Video", "Document", "Quiz"]),
  description: z.string().trim().optional(),
});

export type EducatorLessonFormValues = z.infer<typeof educatorLessonSchema>;
