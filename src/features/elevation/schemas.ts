import { z } from 'zod';

export const PIN_LENGTH = 6;
// Batas alasan mengikuti backend (CONTRACT.md).
const REASON_MIN = 3;
export const REASON_MAX = 200;

export const pinSchema = z
  .string()
  .regex(new RegExp(`^\\d{${PIN_LENGTH}}$`), `PIN harus ${PIN_LENGTH} angka`);

export const dispatchKeySchema = z
  .object({
    password: z.string().min(1, 'Password wajib diisi'),
    newPin: pinSchema,
    confirmPin: z.string(),
  })
  .refine((values) => values.newPin === values.confirmPin, {
    path: ['confirmPin'],
    message: 'PIN tidak sama',
  });

export type DispatchKeyValues = z.infer<typeof dispatchKeySchema>;

/** Isian aksi manual; PIN hanya wajib selama kunci tertutup. */
export const elevationSchema = (needsPin: boolean) =>
  z.object({
    reason: z
      .string()
      .trim()
      .min(REASON_MIN, `Alasan minimal ${REASON_MIN} karakter`)
      .max(REASON_MAX, `Alasan maksimal ${REASON_MAX} karakter`),
    pin: needsPin ? pinSchema : z.string(),
  });

export type ElevationValues = z.infer<ReturnType<typeof elevationSchema>>;
