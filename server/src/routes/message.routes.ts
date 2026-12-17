import { Router } from "express";
import { z } from "zod";

import { protect } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { Message } from "../models/Message.model";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";

export const messageRouter = Router();

messageRouter.use(protect);

messageRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const items = await Message.find({
      $or: [{ sender: req.user.id }, { recipient: req.user.id }],
    })
      .populate("sender", "name avatarUrl role")
      .populate("recipient", "name avatarUrl role")
      .populate("course", "title slug")
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({ items });
  })
);

messageRouter.post(
  "/",
  validate({
    body: z.object({
      recipientId: z.string().trim().min(1),
      courseId: z.string().trim().optional(),
      body: z.string().trim().min(1).max(2000),
    }),
  }),
  asyncHandler(async (req, res) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const { recipientId, courseId, body } = req.body as {
      recipientId: string;
      courseId?: string;
      body: string;
    };

    const message = await Message.create({
      sender: req.user.id,
      recipient: recipientId,
      ...(courseId ? { course: courseId } : {}),
      body,
    });

    res.status(201).json(message);
  })
);
