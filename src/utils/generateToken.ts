import jwt from "jsonwebtoken";
import { envConfig } from "../config/env.js";

export const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, envConfig.JWT_SECRET, {
    expiresIn: envConfig.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
};
