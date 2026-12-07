import { z } from 'zod';

const envSchema = z.object({
  /** Alamat backend tanpa `/api/v1`. */
  VITE_API_URL: z.url({ protocol: /^https?$/ }).default('http://localhost:3000'),
});

const parsed = envSchema.parse(import.meta.env);

export const env = {
  apiUrl: parsed.VITE_API_URL.replace(/\/+$/, ''),
} as const;
