import { isWhatsappNumber } from '@/features/customers/phone';
import type { RouteDistanceBody } from '@/features/locations/api';
import { parseKilometres } from '@/features/master-data/distance.rules';
import type { CreateOrderBody } from './api';

/** Nilai pilihan "Titik bebas" di dropdown patokan. */
export const FREE_POINT = 'free';
/** Sama dengan `MAX_ESTIMATE` backend. */
const MAX_ESTIMATE = 100_000_000;
const METERS_PER_KM = 1000;
/** URL `http(s)` pertama di teks; berhenti di spasi atau tanda kutip/kurung sudut. */
const URL_PATTERN = /https?:\/\/[^\s<>"']+/i;
/** Tanda baca di ujung kalimat yang bukan bagian dari URL. */
const TRAILING_PUNCTUATION = /[).,;:!]+$/;

export interface OrderForm {
  service: CreateOrderBody['service'];
  phone: string;
  name: string;
  pickupId: string;
  pickupText: string;
  pickupZoneId: string;
  /** Pin peta dari link (string seperti isian lain); `''` = tanpa pin. Hanya berarti untuk titik bebas. */
  pickupLat: string;
  pickupLng: string;
  dropId: string;
  dropText: string;
  dropLat: string;
  dropLng: string;
  kilometres: string;
  scheduledAt: string;
  note: string;
  estPurchase: string;
}

export type FieldProblem = [field: keyof OrderForm, message: string];

/** `2026-12-07T14:30` menurut `timeZone` → ISO UTC. Zona Indonesia tidak mengenal jam musim. */
export function zonedToIso(local: string, timeZone: string): string {
  const asUtc = new Date(`${local}:00Z`).getTime();
  // Lokal `sv-SE` menulis "YYYY-MM-DD HH:mm:ss".
  const wall = new Intl.DateTimeFormat('sv-SE', {
    timeZone,
    dateStyle: 'short',
    timeStyle: 'medium',
  }).format(asUtc);
  const offset = new Date(`${wall.replace(' ', 'T')}Z`).getTime() - asUtc;
  return new Date(asUtc - offset).toISOString();
}

/** Kebalikan `zonedToIso`, untuk mengisi isian `datetime-local`. */
export function isoToZonedLocal(iso: string, timeZone: string): string {
  const wall = new Intl.DateTimeFormat('sv-SE', {
    timeZone,
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(iso));
  return wall.replace(' ', 'T');
}

/** Link peta pertama di teks yang ditempel admin (boleh seluruh pesan WhatsApp); `null` bila tidak ada. */
export function extractMapUrl(text: string): string | null {
  const match = URL_PATTERN.exec(text);
  return match ? match[0].replace(TRAILING_PUNCTUATION, '') : null;
}

interface Pin {
  lat: number;
  lng: number;
}

/** Pin sah hanya bila lat dan lng sama-sama terisi dan berupa angka; selain itu bukan pin. */
function pinOf(lat: string, lng: string): Pin | null {
  if (!lat.trim() || !lng.trim()) return null;
  const point = { lat: Number(lat), lng: Number(lng) };
  return Number.isFinite(point.lat) && Number.isFinite(point.lng) ? point : null;
}

type Endpoint = RouteDistanceBody['from'];

/** Satu ujung rute untuk jarak otomatis: pin, patokan, atau `null` bila belum lengkap. */
function endpointOf(id: string, lat: string, lng: string): Endpoint | null {
  if (id === FREE_POINT) return pinOf(lat, lng);
  return id ? { landmarkId: id } : null;
}

/**
 * Badan `POST /route-distances` bila jarak bisa dihitung otomatis: kedua ujung lengkap dan
 * paling sedikit satu berupa pin. `null` untuk dua patokan (memakai jarak antar patokan, bukan
 * gateway), ujung yang belum lengkap, atau titik bebas tanpa pin (jarak manual).
 */
export function autoDistanceBody(
  form: Pick<OrderForm, 'pickupId' | 'dropId' | 'pickupLat' | 'pickupLng' | 'dropLat' | 'dropLng'>,
): RouteDistanceBody | null {
  const from = endpointOf(form.pickupId, form.pickupLat, form.pickupLng);
  const to = endpointOf(form.dropId, form.dropLat, form.dropLng);
  if (!from || !to) return null;
  return 'landmarkId' in from && 'landmarkId' in to ? null : { from, to };
}

/** Meter → isian km ("1,108", "5,2", "1"), kebalikan `parseKilometres`. */
export function metersToKilometres(meters: number): string {
  return String(meters / METERS_PER_KM).replace('.', ',');
}

export const usesFreePoint = (form: Pick<OrderForm, 'pickupId' | 'dropId'>): boolean =>
  form.pickupId === FREE_POINT || form.dropId === FREE_POINT;

function routeProblems(form: OrderForm): FieldProblem[] {
  const problems: FieldProblem[] = [];
  const pickupFree = form.pickupId === FREE_POINT;
  if (!form.pickupId) problems.push(['pickupId', 'Pilih patokan jemput']);
  if (pickupFree && !form.pickupText.trim())
    problems.push(['pickupText', 'Alamat jemput wajib diisi']);
  if (pickupFree && !form.pickupZoneId)
    problems.push(['pickupZoneId', 'Zona jemput wajib dipilih']);
  if (!form.dropId) problems.push(['dropId', 'Pilih patokan tujuan']);
  if (form.dropId === FREE_POINT && !form.dropText.trim())
    problems.push(['dropText', 'Alamat tujuan wajib diisi']);
  if (usesFreePoint(form) && parseKilometres(form.kilometres) === null)
    problems.push(['kilometres', 'Isi jarak dalam km, mis. 4,8']);
  return problems;
}

export function orderProblems(form: OrderForm): FieldProblem[] {
  const problems = routeProblems(form);
  if (!isWhatsappNumber(form.phone)) problems.push(['phone', 'Nomor WA tidak sah']);
  const estimate = form.estPurchase.trim();
  const badEstimate = !/^\d*$/.test(estimate) || Number(estimate) > MAX_ESTIMATE;
  if (form.service === 'TITIP' && badEstimate)
    problems.push(['estPurchase', 'Isi angka rupiah tanpa titik, maksimal 100000000']);
  return problems;
}

/** Isian yang sudah lolos `orderProblems` → badan `POST /orders`. */
export function toOrderBody(form: OrderForm, timeZone: string): CreateOrderBody {
  const name = form.name.trim();
  const note = form.note.trim();
  const estimate = form.service === 'TITIP' ? form.estPurchase.trim() : '';
  return {
    service: form.service,
    customer: { phone: form.phone.trim(), ...(name && { name }) },
    pickup:
      form.pickupId === FREE_POINT
        ? {
            text: form.pickupText.trim(),
            zoneId: form.pickupZoneId,
            ...pinOf(form.pickupLat, form.pickupLng),
          }
        : { landmarkId: form.pickupId },
    drop:
      form.dropId === FREE_POINT
        ? { text: form.dropText.trim(), ...pinOf(form.dropLat, form.dropLng) }
        : { landmarkId: form.dropId },
    // API melarang jarak manual bila keduanya patokan.
    ...(usesFreePoint(form) && { distanceMeters: parseKilometres(form.kilometres) ?? 0 }),
    ...(form.scheduledAt && { scheduledAt: zonedToIso(form.scheduledAt, timeZone) }),
    ...(note && { note }),
    ...(estimate && { estPurchase: Number(estimate) }),
  };
}
