import { z } from 'zod';
import { parseCoordinates } from './coordinates';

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

const coordinates = z.string().transform((text, context) => {
  const point = parseCoordinates(text);
  if (point) return point;
  context.addIssue({
    code: 'custom',
    message: 'Koordinat tidak sah. Contoh: -8.4095, 115.1889',
  });
  return z.NEVER;
});

export const landmarkSchema = z.object({
  name,
  zoneId: z.string().min(1, 'Zona wajib dipilih'),
  coordinates,
});

export type LandmarkInput = z.input<typeof landmarkSchema>;
export type LandmarkValues = z.output<typeof landmarkSchema>;
