import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IProgress extends Document {
  student: Types.ObjectId;
  course: Types.ObjectId;
  completedLessons: Types.ObjectId[];
  lastLesson?: Types.ObjectId;
  progressPercent: number;
  createdAt: Date;
  updatedAt: Date;
}

const progressSchema = new Schema<IProgress>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    completedLessons: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
    lastLesson: { type: Schema.Types.ObjectId, ref: "Lesson" },
    progressPercent: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

progressSchema.index({ student: 1, course: 1 }, { unique: true });

export const Progress = mongoose.model<IProgress>("Progress", progressSchema);
