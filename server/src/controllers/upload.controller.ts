import type { Request, Response } from "express";

import { ROLES } from "../constants/roles";
import { Course } from "../models/Course.model";
import { Lesson } from "../models/Lesson.model";
import { imagekitService } from "../services/imagekit.service";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const getImageKitAuth = asyncHandler(
  async (_req: Request, res: Response) => {
    const auth = imagekitService.getUploadAuthParams();
    res.status(200).json(auth);
  }
);

export const uploadMediaFile = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.file) {
      throw new ApiError(400, "No media file provided.");
    }

    const folderParam = String(req.body?.folder ?? "resources");
    const allowedFolders = new Set([
      "thumbnails",
      "videos",
      "avatars",
      "resources",
    ]);
    const folder = (
      allowedFolders.has(folderParam) ? folderParam : "resources"
    ) as "thumbnails" | "videos" | "avatars" | "resources";

    const isPrivateFile = folder === "videos";
    const uploaded = await imagekitService.uploadBuffer({
      buffer: req.file.buffer,
      fileName: req.file.originalname,
      folder,
      isPrivateFile,
    });

    res.status(201).json(uploaded);
  }
);

export const confirmUpload = asyncHandler(
  async (req: Request, res: Response) => {
    const { fileId, url } = req.body as { fileId: string; url: string };
    res.status(200).json({ fileId, url });
  }
);

export const deleteUpload = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const fileId = String(req.params.fileId ?? "");

    if (req.user.role !== ROLES.ADMIN) {
      const ownedCourse = await Course.findOne({
        instructor: req.user.id,
        thumbnailFileId: fileId,
      });

      if (!ownedCourse) {
        const lesson = await Lesson.findOne({ videoFileId: fileId });
        if (!lesson) {
          throw new ApiError(404, "Media asset not found.");
        }
        const lessonCourse = await Course.findById(lesson.course);
        if (!lessonCourse || lessonCourse.instructor.toString() !== req.user.id) {
          throw new ApiError(403, "You can only delete your own media assets.");
        }
      }
    }

    await imagekitService.deleteFile(fileId);
    res.status(200).json({ deleted: true });
  }
);
