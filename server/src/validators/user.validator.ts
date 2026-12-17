import { z } from "zod";

export const updateProfileSchema = {
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    bio: z.string().trim().max(1000).optional(),
    phone: z.string().trim().max(40).optional(),
    location: z.string().trim().max(120).optional(),
    avatarUrl: z.string().trim().url().optional(),
    preferredLanguage: z.enum(["en", "fr", "es", "ar"]).optional(),
  }),
};

export const changePasswordSchema = {
  body: z.object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128),
  }),
};

export const notificationPreferencesSchema = {
  body: z.object({
    emailNotifications: z.boolean(),
    courseUpdates: z.boolean(),
    marketingEmails: z.boolean(),
  }),
};
