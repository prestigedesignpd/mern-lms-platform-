import type { NextFunction, Request, Response } from "express";

import { MESSAGES } from "../constants/messages";
import type { UserRole } from "../constants/roles";
import { ApiError } from "../utils/ApiError";

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, MESSAGES.AUTH.UNAUTHORIZED));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, MESSAGES.AUTH.FORBIDDEN));
      return;
    }

    next();
  };
}
