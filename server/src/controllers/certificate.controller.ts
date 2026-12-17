import type { Request, Response } from "express";

import { certificateService } from "../services/certificate.service";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const listMyCertificates = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const items = await certificateService.listMyCertificates(req.user.id);
    res.status(200).json({ items });
  }
);

export const getCertificateById = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const certId = String(req.params.id ?? "");
    const cert = await certificateService.getCertificateById(
      certId,
      req.user.id
    );
    res.status(200).json(cert);
  }
);
