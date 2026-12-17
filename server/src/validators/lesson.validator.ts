import { z } from "zod";

export const createSectionSchema = {
  body: z.object({
    courseId: z.string().trim().min(1),
    title: z.string().trim().min(2).max(160),
    order: z.coerce.number().int().min(0).default(0),
  }),
};

export const createLessonSchema = {
  body: z.object({
    courseId: z.string().trim().min(1),
    sectionId: z.string().trim().min(1),
    title: z.string().trim().min(2).max(180),
    type: z.enum(["video", "article", "quiz"]).default("video"),
    order: z.coerce.number().int().min(0).default(0),
    durationSeconds: z.coerce.number().int().min(0).default(0),
    isPreview: z.boolean().default(false),
    videoFileId: z.string().trim().optional(),
    videoUrl: z.string().trim().url().optional(),
    content: z.string().optional(),
  }),
};

export const updateProgressSchema = {
  body: z.object({
    courseId: z.string().trim().min(1),
    lessonId: z.string().trim().min(1),
    completed: z.boolean(),
  }),
};

export const upsertQuizSchema = {
  body: z.object({
    passingScorePercent: z.coerce.number().int().min(1).max(100).default(70),
    questions: z
      .array(
        z.object({
          prompt: z.string().trim().min(3).max(600),
          options: z.array(z.string().trim().min(1)).min(2).max(6),
          correctOptionIndex: z.coerce.number().int().min(0),
          explanation: z.string().trim().max(500).optional(),
        })
      )
      .min(1, "At least one question is required"),
  }),
};

export const submitQuizSchema = {
  body: z.object({
    answers: z.array(z.coerce.number().int().min(0)).min(1),
  }),
};
