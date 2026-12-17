import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IQuizQuestion {
  prompt: string;
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
}

export interface IQuiz extends Document {
  lesson: Types.ObjectId;
  course: Types.ObjectId;
  passingScorePercent: number;
  questions: IQuizQuestion[];
  createdAt: Date;
  updatedAt: Date;
}

const quizQuestionSchema = new Schema<IQuizQuestion>(
  {
    prompt: { type: String, required: true, trim: true, maxlength: 600 },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (arr: string[]) => arr.length >= 2 && arr.length <= 6,
        message: "Each question must have between 2 and 6 options.",
      },
    },
    correctOptionIndex: { type: Number, required: true, min: 0 },
    explanation: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const quizSchema = new Schema<IQuiz>(
  {
    lesson: {
      type: Schema.Types.ObjectId,
      ref: "Lesson",
      required: true,
      unique: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    passingScorePercent: { type: Number, default: 70, min: 1, max: 100 },
    questions: {
      type: [quizQuestionSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export const Quiz = mongoose.model<IQuiz>("Quiz", quizSchema);
