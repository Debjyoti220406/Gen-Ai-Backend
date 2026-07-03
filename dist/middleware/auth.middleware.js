import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { envConfig } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
export const protect = async (req, res, next) => {
    try {
        const token = req.cookies?.token;
        if (!token) {
            throw new ApiError("Not authenticated", 401);
        }
        const decoded = jwt.verify(token, envConfig.JWT_SECRET);
        const user = await User.findById(decoded.userId).select("-password");
        if (!user) {
            throw new ApiError("User not found", 401);
        }
        req.user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
        };
        next();
    }
    catch (error) {
        if (error instanceof ApiError) {
            res.status(error.statusCode).json({ success: false, message: error.message });
            return;
        }
        res.status(401).json({ success: false, message: "Invalid or expired token" });
    }
};
