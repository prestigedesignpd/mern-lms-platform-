import { z } from "zod";

export const updateUserStatusSchema = {
  body: z.object({
    status: z.enum(["active", "suspended"]),
  }),
};

export const reviewApprovalSchema = {
  body: z.object({
    decision: z.enum(["approved", "rejected"]),
    reason: z.string().trim().max(500).optional(),
  }),
};

export const createCategorySchema = {
  body: z.object({
    name: z.string().trim().min(2).max(80),
    description: z.string().trim().min(4).max(500),
    status: z.enum(["active", "inactive"]).default("active"),
  }),
};

export const reviewWithdrawalSchema = {
  body: z.object({
    decision: z.enum(["completed", "rejected"]),
  }),
};

export const updateSettingsSchema = {
  body: z.object({
    general: z.object({
      platformName: z.string().trim().min(2).max(120),
      supportEmail: z.string().trim().email(),
      tagline: z.string().trim().max(260),
      defaultCurrency: z.enum(["NGN", "USD", "EUR", "GBP"]),
      defaultLanguage: z.string().trim().min(2).max(40),
      maintenanceMode: z.boolean(),
    }),
    payments: z.object({
      commissionRatePercent: z.coerce.number().min(0).max(80),
      minimumWithdrawalAmount: z.coerce.number().min(1),
      payoutSchedule: z.enum(["instant", "weekly", "biweekly", "monthly"]),
      paystackMode: z.enum(["test", "live"]),
      autoApproveVerifiedPayouts: z.boolean(),
    }),
    policies: z.object({
      allowStudentRegistration: z.boolean(),
      autoApproveEducators: z.boolean(),
      requireCourseReview: z.boolean(),
      allowFreeEnrollment: z.boolean(),
      maxUploadSizeMb: z.coerce.number().min(10).max(10000),
    }),
    security: z.object({
      enforceAdmin2FA: z.boolean(),
      alertOnNewWithdrawal: z.boolean(),
      alertOnCourseSubmission: z.boolean(),
      sendDailyDigest: z.boolean(),
      sessionTimeoutMinutes: z.coerce.number().min(15).max(1440),
    }),
  }),
};
