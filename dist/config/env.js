import dotenv from "dotenv";
dotenv.config();
const envConfig = {
    PORT: Number(process.env.PORT ?? 5000),
    NODE_ENV: process.env.NODE_ENV ?? "development",
    MONGODB_URI: process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/auth-api",
    JWT_SECRET: process.env.JWT_SECRET ?? "dev-secret-change-me",
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? "7d",
    SARVAM_API_URL: process.env.SARVAM_API_URL,
    SARVAM_API_KEY: process.env.SARVAM_API_KEY,
    OLLAMA_API_URL: process.env.OLLAMA_API_URL,
    GROK_API_URL: process.env.GROK_API_URL,
    GROK_API_KEY: process.env.GROK_API_KEY,
};
export { envConfig };
