import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

export const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, config.jwtSecret, {
    expiresIn: "7d",
  });
};
