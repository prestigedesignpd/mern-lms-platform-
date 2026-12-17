import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface ICourse extends Document {
  title: string;
  slug: string;
  subtitle?: string;
  description: string;
  instructor: Types.ObjectId;
  category: Types.ObjectId;
  level: "Beginner" | "Intermediate" | "Advanced";
  price: number;
  currency: string;
  thumbnailUrl?: string;
  thumbnailFileId?: string;
  status: "draft" | "pending" | "published" | "rejected";
  rejectionReason?: string;
  ratingAverage: number;
  reviewsCount: number;
  studentsCount: number;
  durationSeconds: number;
  lessonsCount: number;
  language: string;
  highlights: string[];
  requirements: string[];
  targetAudience: string[];
  createdAt: Date;
  updatedAt: Date;
}

const courseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    subtitle: { type: String, trim: true, maxlength: 260 },
    description: { type: String, required: true, trim: true },
    instructor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
      index: true,
    },
    price: { type: Number, required: true, min: 0, default: 0 },
    currency: { type: String, default: "USD", uppercase: true, trim: true },
    thumbnailUrl: { type: String, trim: true },
    thumbnailFileId: { type: String, trim: true },
    status: {
      type: String,
      enum: ["draft", "pending", "published", "rejected"],
      default: "draft",
      index: true,
    },
    rejectionReason: { type: String, trim: true },
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    studentsCount: { type: Number, default: 0, min: 0 },
    durationSeconds: { type: Number, default: 0, min: 0 },
    lessonsCount: { type: Number, default: 0, min: 0 },
    language: { type: String, default: "English", trim: true },
    highlights: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    targetAudience: { type: [String], default: [] },
  },
  { timestamps: true }
);

courseSchema.index({ title: "text", subtitle: "text", description: "text" });

export const Course = mongoose.model<ICourse>("Course", courseSchema);
