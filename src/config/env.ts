import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  CORS_ORIGIN: z.string().url().default("http://localhost:3000"),
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_NAME: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().default(""),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().min(1).default("1d"),
  ADMIN_SEED_NAME: z.string().min(1).optional(),
  ADMIN_SEED_USERNAME: z.string().min(1).optional(),
  ADMIN_SEED_PASSWORD: z.string().min(8).optional(),
  SUNFISH_URL: z.string().url().default("https://hris-setting.mcigroup.co.id/sf6/?sfid=sys.sec.cron.api_attendance&dsnAuth=dbsf_mcigroup"),
  SUNFISH_TOKEN: z.string().default(""),
  SUNFISH_COMPANY: z.string().min(1).default("M"),
  SUNFISH_TIMEOUT_MS: z.coerce.number().int().positive().default(30000),
  SUNFISH_TIMEZONE: z.string().min(1).default("Asia/Jakarta"),
  SUNFISH_QUEUE_BATCH_SIZE: z.coerce.number().int().positive().max(100).default(50),
  SUNFISH_SCHEDULER_INTERVAL_MS: z.coerce.number().int().positive().default(60000),
});

export const env = envSchema.parse(process.env);
