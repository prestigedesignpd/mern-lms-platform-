import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IQuizAttempt extends Document {
  student: Types.ObjectId;
  lesson: Types.ObjectId;
  course: Types.ObjectId;
  answers: number[];
  scorePercent: number;
  passed: boolean;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const quizAttemptSchema = new Schema<IQuizAttempt>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    lesson: {
      type: Schema.Types.ObjectId,
      ref: "Lesson",
      required: true,
      index: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    answers: [{ type: Number, required: true }],
    scorePercent: { type: Number, required: true, min: 0, max: 100 },
    passed: { type: Boolean, required: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

quizAttemptSchema.index({ student: 1, lesson: 1, createdAt: -1 });

export const QuizAttempt = mongoose.model<IQuizAttempt>(
  "QuizAttempt",
  quizAttemptSchema
);
