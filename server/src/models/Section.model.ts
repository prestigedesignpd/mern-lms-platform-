import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface ISection extends Document {
  course: Types.ObjectId;
  title: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const sectionSchema = new Schema<ISection>(
  {
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    order: { type: Number, required: true, min: 0, default: 0 },
  },
  { timestamps: true }
);

sectionSchema.index({ course: 1, order: 1 });

export const Section = mongoose.model<ISection>("Section", sectionSchema);
