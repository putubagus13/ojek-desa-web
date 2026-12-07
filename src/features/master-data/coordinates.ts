export interface Point {
  lat: number;
  lng: number;
}

const MAX_LAT = 90;
const MAX_LNG = 180;
const DECIMALS = 6;
const NUMBER = '-?\\d+(?:\\.\\d+)?';
const PAIR = new RegExp(`^\\(?\\s*(${NUMBER})(?:\\s*,\\s*|\\s+)(${NUMBER})\\s*\\)?$`);

/** Zoom saat satu titik sudah diketahui: cukup dekat untuk melihat jalan. */
export const PIN_ZOOM = 15;
const INDONESIA = { center: [-2.5, 118] as [number, number], zoom: 5 };

/** Membaca "lintang, bujur" seperti yang disalin dari Google Maps; `null` bila tidak sah. */
export function parseCoordinates(text: string): Point | null {
  const match = PAIR.exec(text.trim());
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (Math.abs(lat) > MAX_LAT || Math.abs(lng) > MAX_LNG) return null;
  // Backend menolak (0, 0): biasanya tanda koordinat belum diisi.
  return lat === 0 && lng === 0 ? null : { lat, lng };
}

export function formatCoordinates({ lat, lng }: Point): string {
  return `${Number(lat.toFixed(DECIMALS))}, ${Number(lng.toFixed(DECIMALS))}`;
}

/** Pusat peta saat dibuka: titik terpilih, kalau tidak tengah-tengah patokan yang ada. */
export function initialView(selected: Point | null, others: readonly Point[]) {
  if (selected) return { center: [selected.lat, selected.lng] as [number, number], zoom: PIN_ZOOM };
  if (others.length === 0) return INDONESIA;
  const lat = others.reduce((sum, point) => sum + point.lat, 0) / others.length;
  const lng = others.reduce((sum, point) => sum + point.lng, 0) / others.length;
  return { center: [lat, lng] as [number, number], zoom: PIN_ZOOM - 2 };
}
