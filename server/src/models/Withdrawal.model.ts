import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IWithdrawal extends Document {
  educator: Types.ObjectId;
  reference: string;
  amount: number;
  method: "bank_transfer" | "paypal";
  accountDetails: string;
  status: "pending" | "processing" | "completed" | "rejected";
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const withdrawalSchema = new Schema<IWithdrawal>(
  {
    educator: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    reference: { type: String, required: true, unique: true, trim: true },
    amount: { type: Number, required: true, min: 1 },
    method: {
      type: String,
      enum: ["bank_transfer", "paypal"],
      required: true,
    },
    accountDetails: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "rejected"],
      default: "pending",
      index: true,
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

export const Withdrawal = mongoose.model<IWithdrawal>(
  "Withdrawal",
  withdrawalSchema
);
