import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface INotification extends Document {
  recipient?: Types.ObjectId;
  audience: "user" | "admin";
  category: "system" | "user_activity" | "financial";
  title: string;
  message: string;
  unread: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    recipient: { type: Schema.Types.ObjectId, ref: "User", index: true },
    audience: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      index: true,
    },
    category: {
      type: String,
      enum: ["system", "user_activity", "financial"],
      default: "system",
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 500 },
    unread: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Notification = mongoose.model<INotification>(
  "Notification",
  notificationSchema
);
