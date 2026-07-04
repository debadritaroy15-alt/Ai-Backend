import type { Response } from "express";

export const sendSuccess = <T>(res: Response, message: string, data: T | null = null, statusCode = 200): Response => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendError = (res: Response, message: string, statusCode = 400): Response => {
  return res.status(statusCode).json({
    success: false,
    message,
  });
};
