import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface ITransaction extends Document {
  user: Types.ObjectId;
  type: "sale" | "withdrawal" | "refund" | "other";
  reference: string;
  amount: number;
  platformFee: number;
  educatorEarning: number;
  status: "completed" | "processing" | "pending";
  paymentMethod: string;
  createdAt: Date;
  updatedAt: Date;
}

const transactionSchema = new Schema<ITransaction>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["sale", "withdrawal", "refund", "other"],
      required: true,
      index: true,
    },
    reference: { type: String, required: true, index: true, trim: true },
    amount: { type: Number, required: true },
    platformFee: { type: Number, default: 0 },
    educatorEarning: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["completed", "processing", "pending"],
      default: "completed",
      index: true,
    },
    paymentMethod: { type: String, default: "Paystack", trim: true },
  },
  { timestamps: true }
);

export const Transaction = mongoose.model<ITransaction>(
  "Transaction",
  transactionSchema
);
