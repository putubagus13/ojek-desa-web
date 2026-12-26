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

const WHATSAPP_BASE_URL = 'https://wa.me';

/**
 * Tautan yang membuka chat WhatsApp customer dengan teks sudah terisi. Nomor dan teks terikat
 * dalam satu tautan supaya pesan untuk A tidak tertempel ke chat B. Tanpa nomor yang wajar
 * hasilnya `null`: tautan tanpa nomor membuka pemilih kontak, yaitu salah-chat yang sama.
 */
export function whatsappLink(phone: string, text: string): string | null {
  if (!isWhatsappNumber(phone)) return null;
  return `${WHATSAPP_BASE_URL}/${toWhatsappDigits(phone)}?text=${encodeURIComponent(text)}`;
}
