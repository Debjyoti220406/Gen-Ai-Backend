import type { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service.js";
import { sendError, sendSuccess } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { envConfig } from "../config/env.js";

const authService = new AuthService();

const setAuthCookie = (res: Response, token: string): void => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: envConfig.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await authService.register(req.body);
    setAuthCookie(res, result.token);
    sendSuccess(res, "Registration successful", { user: result.user });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await authService.login(req.body);
    setAuthCookie(res, result.token);
    sendSuccess(res, "Login successful", { user: result.user });
  } catch (error) {
    next(error);
  }
};

export const logout = (req: Request, res: Response): void => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: envConfig.NODE_ENV === "production",
    sameSite: "lax",
  });
  sendSuccess(res, "Logout successful", {});
};

export const getMe = (req: Request, res: Response, next: NextFunction): void => {
  try {
    if (!req.user) {
      throw new ApiError("Not authenticated", 401);
    }

    sendSuccess(res, "User fetched successfully", { user: req.user });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError("Not authenticated", 401);
    }

    const result = await authService.changePassword(req.user.id, req.body);
    sendSuccess(res, "Password changed successfully", { user: result.user });
  } catch (error) {
    next(error);
  }
};
