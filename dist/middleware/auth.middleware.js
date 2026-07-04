import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { sendError } from "../utils/ApiResponse.js";
import { config } from "../config/env.js";
export const protect = async (req, res, next) => {
    try {
        const token = req.cookies?.token;
        if (!token) {
            sendError(res, "Not authenticated", 401);
            return;
        }
        const decoded = jwt.verify(token, config.jwtSecret);
        const user = await User.findById(decoded.userId).select("-password");
        if (!user) {
            sendError(res, "User not found", 401);
            return;
        }
        req.user = {
            id: user._id.toString(),
            role: user.role,
        };
        next();
    }
    catch (error) {
        sendError(res, "Invalid or expired token", 401);
    }
};
