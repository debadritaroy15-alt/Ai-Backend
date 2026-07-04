import dotenv from "dotenv";
import { z } from "zod";
dotenv.config();
const envSchema = z.object({
    PORT: z.string().default("5000"),
    MONGO_URI: z.string().min(1, "MONGO_URI is required"),
    JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    CLIENT_URL: z.string().default("http://localhost:3000"),
    COOKIE_SECURE: z.string().optional(),
    GROK_API_KEY: z.string().optional(),
    SARVAM_API_KEY: z.string().optional(),
});
const env = envSchema.parse(process.env);
export const config = {
    port: Number(env.PORT),
    mongoUri: env.MONGO_URI,
    jwtSecret: env.JWT_SECRET,
    nodeEnv: env.NODE_ENV,
    clientUrl: env.CLIENT_URL,
    cookieSecure: env.COOKIE_SECURE === "true",
    grokApiKey: env.GROK_API_KEY ?? "",
    sarvamApiKey: env.SARVAM_API_KEY ?? "",
};
