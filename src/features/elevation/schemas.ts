import { z } from 'zod';

export const PIN_LENGTH = 6;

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
