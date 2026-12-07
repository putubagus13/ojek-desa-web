import { z } from 'zod';

// Batas mengikuti DTO backend (`zones.dto.ts`).
const ZONE_CODE_MAX = 4;
const NAME_MAX = 100;

const name = z
  .string()
  .trim()
  .min(1, 'Nama wajib diisi')
  .max(NAME_MAX, `Nama maksimal ${NAME_MAX} karakter`);

export const zoneSchema = z.object({
  // Kode pendek karena dipakai di tombol bot Telegram.
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(1, 'Kode wajib diisi')
    .max(ZONE_CODE_MAX, `Kode maksimal ${ZONE_CODE_MAX} karakter`)
    .regex(/^[A-Z0-9]+$/, 'Hanya huruf dan angka'),
  name,
  neighborIds: z.array(z.string()),
});

export type ZoneValues = z.infer<typeof zoneSchema>;
