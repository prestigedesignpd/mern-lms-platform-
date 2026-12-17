import type { Request, Response } from "express";

import { withdrawalService } from "../services/withdrawal.service";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const listMyWithdrawals = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const result = await withdrawalService.getEducatorWithdrawals(req.user.id);
    res.status(200).json(result);
  }
);

export const requestWithdrawal = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const withdrawal = await withdrawalService.requestWithdrawal(
      req.user.id,
      req.body
    );
    res.status(201).json(withdrawal);
  }
);
