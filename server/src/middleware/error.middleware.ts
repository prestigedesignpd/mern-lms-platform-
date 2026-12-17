import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";
import { logger } from "../utils/logger";

interface MongoErrorLike extends Error {
  code?: number;
  keyValue?: Record<string, unknown>;
}

export function errorMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  let statusCode = 500;
  let message = "Internal server error";
  let errors: unknown;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";
    errors = err.flatten().fieldErrors;
  } else if (err instanceof Error) {
    const mongoErr = err as MongoErrorLike;
    if (mongoErr.code === 11000) {
      statusCode = 409;
      const duplicateField = mongoErr.keyValue
        ? Object.keys(mongoErr.keyValue).join(", ")
        : "resource";
      message = `Duplicate value for ${duplicateField}`;
    } else if (err.name === "CastError") {
      statusCode = 400;
      message = "Invalid identifier format";
    } else if (err.name === "ValidationError") {
      statusCode = 400;
      message = err.message;
    } else if (
      err.name === "JsonWebTokenError" ||
      err.name === "TokenExpiredError"
    ) {
      statusCode = 401;
      message = "Invalid or expired authentication token";
    } else if (env.NODE_ENV !== "production") {
      message = err.message;
    }
  }

  if (statusCode >= 500) {
    logger.error(
      { err, method: req.method, path: req.originalUrl },
      "Unhandled server error"
    );
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors !== undefined ? { errors } : {}),
    ...(env.NODE_ENV === "development" && err instanceof Error
      ? { stack: err.stack }
      : {}),
  });
}
