import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi'),
});

export type LoginValues = z.infer<typeof loginSchema>;

// Hanya jalur di dalam aplikasi: diawali satu garis miring.
const returnStateSchema = z.object({ from: z.string().regex(/^\/(?!\/)/) });

/** Tujuan setelah masuk: halaman yang tadinya diminta, atau beranda. */
export function returnPath(locationState: unknown): string {
  const parsed = returnStateSchema.safeParse(locationState);
  return parsed.success ? parsed.data.from : '/';
}
