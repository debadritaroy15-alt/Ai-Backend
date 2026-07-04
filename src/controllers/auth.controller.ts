import type { Response, NextFunction } from "express";
import { authService } from "../services/auth.service.js";
import { sendError, sendSuccess } from "../utils/ApiResponse.js";
import { config } from "../config/env.js";
import type { AuthenticatedRequest } from "../middleware/auth.middleware.js";

const setAuthCookie = (res: Response, token: string): void => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const authController = {
  register: async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await authService.register(req.body);
      sendSuccess(res, "Registration successful", result, 201);
    } catch (error) {
      next(error);
    }
  },

  login: async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await authService.login(req.body);
      setAuthCookie(res, result.token);
      sendSuccess(res, "Login successful", {
        user: result.user,
      });
    } catch (error) {
      next(error);
    }
  },

  logout: async (_req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      res.clearCookie("token", {
        httpOnly: true,
        secure: config.cookieSecure,
        sameSite: "lax",
      });
      sendSuccess(res, "Logout successful");
    } catch (error) {
      next(error);
    }
  },

  forgotPassword: async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await authService.forgotPassword(req.body);
      sendSuccess(res, result.message, null);
    } catch (error) {
      next(error);
    }
  },

  me: async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user?.id) {
        sendError(res, "Not authenticated", 401);
        return;
      }

      const result = await authService.getCurrentUser(req.user.id);
      sendSuccess(res, "User fetched successfully", result);
    } catch (error) {
      next(error);
    }
  },

  changePassword: async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user?.id) {
        sendError(res, "Not authenticated", 401);
        return;
      }

      const result = await authService.changePassword(req.user.id, req.body);
      sendSuccess(res, "Password changed successfully", result);
    } catch (error) {
      next(error);
    }
  },
};
