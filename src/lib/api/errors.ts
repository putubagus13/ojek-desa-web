import { isAxiosError } from 'axios';
import { z } from 'zod';

const errorBodySchema = z.object({
  error: z.object({ code: z.string(), message: z.string(), details: z.unknown().optional() }),
});

/** Galat API yang sudah seragam. `message` berbahasa Indonesia dan boleh langsung ditampilkan. */
export class ApiError extends Error {
  readonly code: string;
  readonly status: number | undefined;
  readonly details: unknown;

  constructor(code: string, message: string, status?: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

/** Mengubah apa pun yang dilempar menjadi `ApiError` (envelope `{ error }` dari backend). */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (!isAxiosError<unknown>(error))
    return new ApiError('UNKNOWN_ERROR', 'Terjadi kesalahan tak terduga');
  if (!error.response) {
    return new ApiError('NETWORK_ERROR', 'Tidak bisa menghubungi server. Periksa koneksi Anda.');
  }
  const { status, data } = error.response;
  const body = errorBodySchema.safeParse(data);
  if (!body.success) {
    return new ApiError('UNKNOWN_ERROR', 'Server mengirim respons yang tidak dikenali', status);
  }
  const { code, message, details } = body.data.error;
  return new ApiError(code, message, status, details);
}
