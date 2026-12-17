import multer from "multer";

import { ApiError } from "../utils/ApiError";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
  "application/pdf",
]);

export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB buffer limit for direct server uploads
  },
  fileFilter(_req, file, callback) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      callback(
        new ApiError(
          400,
          `Unsupported file type: ${file.mimetype}. Allowed: JPEG, PNG, WebP, MP4, WebM, PDF.`
        )
      );
      return;
    }
    callback(null, true);
  },
});
