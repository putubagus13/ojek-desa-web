import { z } from 'zod';
import type { Role } from '@/features/auth/api';
import { pinSchema } from '@/features/elevation/schemas';

// Batas mengikuti `validation.constants.ts` di backend.
const USERNAME_MIN = 3;
const USERNAME_MAX = 32;
const PASSWORD_MIN = 10;
const PASSWORD_MAX = 128;
const NAME_MAX = 100;

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: 'Pengelola',
  ADMIN: 'Admin',
  COORDINATOR: 'Koordinator',
};

/** OWNER hanya dibuat lewat seed backend, tidak bisa diberikan dari dashboard. */
export const ASSIGNABLE_ROLES = ['ADMIN', 'COORDINATOR'] as const;

const username = z
  .string()
  .trim()
  .toLowerCase()
  .min(USERNAME_MIN, `Username minimal ${USERNAME_MIN} karakter`)
  .max(USERNAME_MAX, `Username maksimal ${USERNAME_MAX} karakter`)
  .regex(/^[a-z0-9._-]+$/, 'Hanya huruf, angka, titik, garis bawah, dan strip');

const name = z
  .string()
  .trim()
  .min(1, 'Nama wajib diisi')
  .max(NAME_MAX, `Nama maksimal ${NAME_MAX} karakter`);

const password = z
  .string()
  .min(PASSWORD_MIN, `Password minimal ${PASSWORD_MIN} karakter`)
  .max(PASSWORD_MAX, `Password maksimal ${PASSWORD_MAX} karakter`);

export const createAccountSchema = z.object({
  username,
  name,
  role: z.enum(ASSIGNABLE_ROLES),
  password,
  canManualDispatch: z.boolean(),
});

export const editAccountSchema = z.object({
  name,
  role: z.enum(ASSIGNABLE_ROLES),
  canManualDispatch: z.boolean(),
});

export const resetPasswordSchema = z.object({ newPassword: password });

export const resetPinSchema = z.object({ pin: pinSchema });

export type ResetPinValues = z.infer<typeof resetPinSchema>;
export type CreateAccountValues = z.infer<typeof createAccountSchema>;
export type EditAccountValues = z.infer<typeof editAccountSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
