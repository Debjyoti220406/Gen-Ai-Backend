import dotenv from "dotenv";

dotenv.config();

export interface EnvConfig {
  PORT: number;
  NODE_ENV: string;
  MONGODB_URI: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  SARVAM_API_URL?: string;
  SARVAM_API_KEY?: string;
  OLLAMA_API_URL?: string;
  GROK_API_URL?: string;
  GROK_API_KEY?: string;
}

const envConfig: EnvConfig = {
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
