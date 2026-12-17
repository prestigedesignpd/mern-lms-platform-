import { Router } from "express";

import { ROLES } from "../constants/roles";
import {
  confirmUpload,
  deleteUpload,
  getImageKitAuth,
  uploadMediaFile,
} from "../controllers/upload.controller";
import { protect } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";
import { uploadMiddleware } from "../middleware/upload.middleware";
import { validate } from "../middleware/validate.middleware";
import { confirmUploadSchema } from "../validators/upload.validator";

export const uploadRouter = Router();

uploadRouter.use(protect, authorize(ROLES.EDUCATOR, ROLES.ADMIN));

uploadRouter.get("/imagekit-auth", getImageKitAuth);
uploadRouter.post("/file", uploadMiddleware.single("file"), uploadMediaFile);
uploadRouter.post("/confirm", validate(confirmUploadSchema), confirmUpload);
uploadRouter.delete("/:fileId", deleteUpload);
