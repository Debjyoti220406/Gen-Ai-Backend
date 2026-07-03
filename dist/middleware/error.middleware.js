import { ApiError } from "../utils/ApiError.js";
export const errorHandler = (err, _req, res, _next) => {
    if (err instanceof ApiError) {
        res.status(err.statusCode).json({ success: false, message: err.message });
        return;
    }
    if (err instanceof Error) {
        res.status(500).json({ success: false, message: err.message });
        return;
    }
    res.status(500).json({ success: false, message: "Internal server error" });
};
