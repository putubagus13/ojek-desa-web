import { z } from 'zod';

export interface Setting {
  key: string;
  value: number | string | number[];
  group: string;
  unit: string | null;
  description: string;
}

/** react-hook-form membaca titik sebagai objek bersarang, padahal kunci pengaturan memakainya. */
export const fieldName = (key: string): string => key.replace('.', '__');

export const wholeNumber = z
  .string()
  .trim()
  .regex(/^\d+$/, 'Isi angka bulat tanpa titik atau koma')
  .transform(Number);

const text = z.string().trim().min(1, 'Wajib diisi');

// Batasnya sama dengan backend.
const REASON_MIN = 3;
const REASON_MAX = 500;
const reason = z
  .string()
  .trim()
  .max(REASON_MAX, `Alasan maksimal ${REASON_MAX} karakter`)
  .refine((value) => value === '' || value.length >= REASON_MIN, {
    message: `Alasan minimal ${REASON_MIN} karakter`,
  })
  .optional();

/** Skema formulir satu kelompok; batas nilai tiap pengaturan tetap diperiksa backend. */
export function groupSchema(settings: readonly Setting[]) {
  const shape = settings.map((setting) => [
    fieldName(setting.key),
    typeof setting.value === 'number' ? wholeNumber : text,
  ]);
  const fields = Object.fromEntries(shape) as Record<string, z.ZodType<number | string, string>>;
  return z.object({ ...fields, reason });
}

export function changedValues(
  settings: readonly Setting[],
  values: Record<string, number | string>,
): Record<string, number | string> {
  const changed = settings.flatMap((setting) => {
    const next = values[fieldName(setting.key)];
    return next === undefined || next === setting.value ? [] : [[setting.key, next] as const];
  });
  return Object.fromEntries(changed);
}
