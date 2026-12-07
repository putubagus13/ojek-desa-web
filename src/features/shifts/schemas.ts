import { z } from 'zod';

// Batas mengikuti DTO backend (`shifts.dto.ts`).
const MAX_NOTE_LENGTH = 2000;
const MIN_REASON_LENGTH = 3;
const MAX_REASON_LENGTH = 500;

const note = z.string().trim().max(MAX_NOTE_LENGTH, `Catatan maksimal ${MAX_NOTE_LENGTH} karakter`);

export const endShiftSchema = z.object({
  handoverNote: note.min(1, 'Catatan serah terima wajib diisi'),
});

export const forceEndSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(MIN_REASON_LENGTH, `Alasan minimal ${MIN_REASON_LENGTH} karakter`)
    .max(MAX_REASON_LENGTH, `Alasan maksimal ${MAX_REASON_LENGTH} karakter`),
  // Kosong berarti tidak dikirim: backend menolak string kosong.
  handoverNote: note.transform((value) => value || undefined),
});

export type EndShiftValues = z.infer<typeof endShiftSchema>;
export type ForceEndInput = z.input<typeof forceEndSchema>;
export type ForceEndValues = z.output<typeof forceEndSchema>;
