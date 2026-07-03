import mongoose from "mongoose";
import { envConfig } from "./env.js";
export const connectDatabase = async () => {
    try {
        await mongoose.connect(envConfig.MONGODB_URI);
        console.log("MongoDB connected successfully");
    }
    catch (error) {
        console.error("MongoDB connection failed:", error);
        throw error;
    }
};
