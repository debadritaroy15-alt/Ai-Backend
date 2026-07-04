import type { ErrorRequestHandler, Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError.js";
import { sendError } from "../utils/ApiResponse.js";

export const errorHandler: ErrorRequestHandler = (err: unknown, req: Request, res: Response, next: NextFunction): void => {
  if (err instanceof ApiError) {
    sendError(res, err.message, err.statusCode);
    return;
  }

  if (err instanceof Error) {
    sendError(res, err.message, 500);
    return;
  }

  sendError(res, "Internal server error", 500);
};
