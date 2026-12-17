import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IPayment extends Document {
  student: Types.ObjectId;
  course: Types.ObjectId;
  reference: string;
  amountMinor: number;
  currency: string;
  status: "pending" | "success" | "failed" | "refunded";
  provider: "paystack";
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    reference: { type: String, required: true, unique: true, trim: true },
    amountMinor: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "NGN", uppercase: true, trim: true },
    status: {
      type: String,
      enum: ["pending", "success", "failed", "refunded"],
      default: "pending",
      index: true,
    },
    provider: { type: String, enum: ["paystack"], default: "paystack" },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>("Payment", paymentSchema);
