import { config } from 'dotenv';
import { z } from 'zod';

config({ path: ['.env', '../../.env'] });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1).optional(),
  WEB_ORIGIN: z.string().default('http://localhost:5173,http://localhost:4173'),
  PUBLIC_BASE_URL: z.string().default('http://localhost:4000'),
  SESSION_SECRET: z.string().min(16).optional(),
  SESSION_TTL_HOURS: z.coerce.number().int().positive().default(8),
  STORAGE_DRIVER: z.enum(['local']).default('local'),
  STORAGE_LOCAL_DIR: z.string().default('./apps/api/uploads'),
  UPLOAD_MAX_SIZE: z.coerce.number().int().positive().default(5 * 1024 * 1024),
  UPLOAD_ALLOWED_MIME: z.string().default('image/jpeg,image/png,image/webp'),
});

export const env = envSchema.parse(process.env);
