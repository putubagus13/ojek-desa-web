const COUNTRY_CODE = '62';

/**
 * Bentuk baku `62…`, mengikuti `normalizePhone` di backend (FR-CUS-01), supaya nomor yang ditulis
 * berbeda tetap dikenali sebagai customer yang sama.
 */
export function toWhatsappDigits(input: string): string {
  let digits = input.replace(/[\s\-.()+]/g, '');
  if (digits.startsWith('0')) digits = `${COUNTRY_CODE}${digits.slice(1)}`;
  else if (digits.startsWith('8')) digits = `${COUNTRY_CODE}${digits}`;
  return digits.replace(/^620/, COUNTRY_CODE);
}

/** Nomor seluler Indonesia yang wajar; sama dengan pola backend. */
export const isWhatsappNumber = (input: string): boolean =>
  /^628\d{8,11}$/.test(toWhatsappDigits(input));
