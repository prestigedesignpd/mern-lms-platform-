import mongoose, { Schema, type Document } from "mongoose";

export interface ISettings extends Document {
  key: "platform";
  general: {
    platformName: string;
    supportEmail: string;
    tagline: string;
    defaultCurrency: "NGN" | "USD" | "EUR" | "GBP";
    defaultLanguage: string;
    maintenanceMode: boolean;
  };
  payments: {
    commissionRatePercent: number;
    minimumWithdrawalAmount: number;
    payoutSchedule: "instant" | "weekly" | "biweekly" | "monthly";
    paystackMode: "test" | "live";
    autoApproveVerifiedPayouts: boolean;
  };
  policies: {
    allowStudentRegistration: boolean;
    autoApproveEducators: boolean;
    requireCourseReview: boolean;
    allowFreeEnrollment: boolean;
    maxUploadSizeMb: number;
  };
  security: {
    enforceAdmin2FA: boolean;
    alertOnNewWithdrawal: boolean;
    alertOnCourseSubmission: boolean;
    sendDailyDigest: boolean;
    sessionTimeoutMinutes: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    key: { type: String, enum: ["platform"], default: "platform", unique: true },
    general: {
      platformName: { type: String, default: "LMS Academy" },
      supportEmail: { type: String, default: "support@lms.example.com" },
      tagline: {
        type: String,
        default: "Practical, industry-ready courses taught by experts.",
      },
      defaultCurrency: {
        type: String,
        enum: ["NGN", "USD", "EUR", "GBP"],
        default: "USD",
      },
      defaultLanguage: { type: String, default: "English" },
      maintenanceMode: { type: Boolean, default: false },
    },
    payments: {
      commissionRatePercent: { type: Number, default: 15, min: 0, max: 80 },
      minimumWithdrawalAmount: { type: Number, default: 50, min: 1 },
      payoutSchedule: {
        type: String,
        enum: ["instant", "weekly", "biweekly", "monthly"],
        default: "weekly",
      },
      paystackMode: { type: String, enum: ["test", "live"], default: "test" },
      autoApproveVerifiedPayouts: { type: Boolean, default: false },
    },
    policies: {
      allowStudentRegistration: { type: Boolean, default: true },
      autoApproveEducators: { type: Boolean, default: false },
      requireCourseReview: { type: Boolean, default: true },
      allowFreeEnrollment: { type: Boolean, default: true },
      maxUploadSizeMb: { type: Number, default: 500, min: 10 },
    },
    security: {
      enforceAdmin2FA: { type: Boolean, default: true },
      alertOnNewWithdrawal: { type: Boolean, default: true },
      alertOnCourseSubmission: { type: Boolean, default: true },
      sendDailyDigest: { type: Boolean, default: false },
      sessionTimeoutMinutes: { type: Number, default: 60, min: 15 },
    },
  },
  { timestamps: true }
);

export const Settings = mongoose.model<ISettings>("Settings", settingsSchema);
