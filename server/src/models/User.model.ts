import mongoose, { Schema, type Document, type Types } from "mongoose";

import type { UserRole } from "../constants/roles";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status: "active" | "suspended";
  isVerified: boolean;
  avatarUrl?: string;
  bio?: string;
  phone?: string;
  location?: string;
  preferredLanguage: "en" | "fr" | "es" | "ar";
  wishlist: Types.ObjectId[];
  interests: string[];
  specializations: string[];
  notificationPreferences: {
    emailNotifications: boolean;
    courseUpdates: boolean;
    marketingEmails: boolean;
  };
  verificationTokenHash?: string;
  verificationTokenExpires?: Date;
  resetPasswordTokenHash?: string;
  resetPasswordExpires?: Date;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["student", "educator", "admin"],
      default: "student",
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
      index: true,
    },
    isVerified: { type: Boolean, default: false },
    avatarUrl: { type: String, trim: true },
    bio: { type: String, trim: true, maxlength: 1000 },
    phone: { type: String, trim: true, maxlength: 40 },
    location: { type: String, trim: true, maxlength: 120 },
    preferredLanguage: {
      type: String,
      enum: ["en", "fr", "es", "ar"],
      default: "en",
    },
    wishlist: [{ type: Schema.Types.ObjectId, ref: "Course" }],
    interests: [{ type: String, trim: true }],
    specializations: [{ type: String, trim: true }],
    notificationPreferences: {
      emailNotifications: { type: Boolean, default: true },
      courseUpdates: { type: Boolean, default: true },
      marketingEmails: { type: Boolean, default: false },
    },
    verificationTokenHash: { type: String, select: false },
    verificationTokenExpires: { type: Date, select: false },
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", userSchema);
