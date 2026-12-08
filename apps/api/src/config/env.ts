import 'dotenv/config';
import path from 'path';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(8).default('dev-bloomiq-jwt-secret-change-me'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  UPLOAD_DIR: z.string().default('./uploads'),
  AI_SERVICE_URL: z.string().url().default('http://localhost:8000'),
  INTERNAL_API_KEY: z.string().default('dev-internal-api-key')
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  UPLOAD_DIR_ABS: path.resolve(process.cwd(), parsed.data.UPLOAD_DIR)
};
