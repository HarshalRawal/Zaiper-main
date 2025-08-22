import { z } from "zod";
import dotenv from "dotenv"
dotenv.config()
const envSchema = z.object({
  PORT: z.string().transform((val) => parseInt(val, 10)), // number
  BASEURL: z.string().url(),
  SIGNED_SECRET: z.string(),
  DATABASE_URL: z.string(),
  WEBHOOK_BASE_URL: z.url(),
  ACCESS_TOKEN_SECRET: z.string(),
  ACCESS_TOKEN_EXPIRY: z.string(), 
  REFRESH_TOKEN_SECRET: z.string(),
  REFRESH_TOKEN_EXPIRY: z.string(),
  REPLAY_USE_BODY_HASH: z.string(), 
  REPLAY_TTL_SEC:z.string(),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("❌ Invalid environment variables:", parsedEnv.error.format());
  process.exit(1);
}

export const env = parsedEnv.data;
