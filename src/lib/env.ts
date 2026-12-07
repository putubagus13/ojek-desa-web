import { z } from 'zod';

export const envSchema = z.object({
  /** Alamat backend tanpa `/api/v1`; '' berarti satu alamat dengan dashboard. */
  VITE_API_URL: z
    .union([z.literal(''), z.url({ protocol: /^https?$/ })])
    .default('http://localhost:3000'),
});

const parsed = envSchema.parse(import.meta.env);

export const env = {
  apiUrl: parsed.VITE_API_URL.replace(/\/+$/, ''),
} as const;
