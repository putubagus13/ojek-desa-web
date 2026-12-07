import { z } from 'zod';
import { isWhatsappNumber } from '@/features/customers/phone';

const NAME_MAX = 100;
/** Sama dengan pola backend: 1–2 huruf wilayah, 1–4 angka, 0–3 huruf seri. */
const PLATE_PATTERN = /^[A-Z]{1,2} ?\d{1,4} ?[A-Z]{0,3}$/i;

export const driverSchema = z.object({
  name: z.string().trim().min(1, 'Nama wajib diisi').max(NAME_MAX, 'Nama terlalu panjang'),
  phone: z.string().trim().refine(isWhatsappNumber, 'Nomor WA tidak valid'),
  vehicle: z.string().trim().min(1, 'Motor wajib diisi').max(NAME_MAX, 'Isian terlalu panjang'),
  plate: z
    .string()
    .trim()
    .refine((value) => PLATE_PATTERN.test(value.replace(/\s+/g, ' ')), 'Plat nomor tidak valid'),
});

export type DriverValues = z.infer<typeof driverSchema>;
