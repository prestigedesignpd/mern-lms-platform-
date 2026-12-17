import { Router } from "express";

import {
  getCertificateById,
  listMyCertificates,
} from "../controllers/certificate.controller";
import { protect } from "../middleware/auth.middleware";

export const certificateRouter = Router();

certificateRouter.use(protect);
certificateRouter.get("/", listMyCertificates);
certificateRouter.get("/:id", getCertificateById);
