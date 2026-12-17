import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface ILesson extends Document {
  course: Types.ObjectId;
  section: Types.ObjectId;
  title: string;
  type: "video" | "article" | "quiz";
  order: number;
  durationSeconds: number;
  isPreview: boolean;
  videoFileId?: string;
  videoUrl?: string;
  content?: string;
  createdAt: Date;
  updatedAt: Date;
}

const lessonSchema = new Schema<ILesson>(
  {
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    section: {
      type: Schema.Types.ObjectId,
      ref: "Section",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    type: {
      type: String,
      enum: ["video", "article", "quiz"],
      default: "video",
    },
    order: { type: Number, required: true, min: 0, default: 0 },
    durationSeconds: { type: Number, default: 0, min: 0 },
    isPreview: { type: Boolean, default: false },
    videoFileId: { type: String, trim: true },
    videoUrl: { type: String, trim: true },
    content: { type: String },
  },
  { timestamps: true }
);

lessonSchema.index({ section: 1, order: 1 });

export const Lesson = mongoose.model<ILesson>("Lesson", lessonSchema);
