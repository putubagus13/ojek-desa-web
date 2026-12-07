import type { Distance, Landmark } from './api';

const METERS_PER_KM = 1000;
/** Sama dengan `MAX_DISTANCE_METERS` backend; menangkap salah ketik. */
const MAX_METERS = 1_000_000;

export interface DistanceRow {
  target: Landmark;
  outbound: Distance | undefined;
  inbound: Distance | undefined;
}

/** Jarak bersifat searah (ADR-0012), jadi pergi dan pulang ditampilkan terpisah. */
export function buildDistanceRows(
  originId: string,
  landmarks: readonly Landmark[],
  fromOrigin: readonly Distance[],
  toOrigin: readonly Distance[],
): DistanceRow[] {
  const outbound = new Map(fromOrigin.map((item) => [item.toId, item]));
  const inbound = new Map(toOrigin.map((item) => [item.fromId, item]));
  return landmarks
    .filter((target) => target.id !== originId)
    .map((target) => ({
      target,
      outbound: outbound.get(target.id),
      inbound: inbound.get(target.id),
    }));
}

/** Isian "4,8" atau "4.8" (km) menjadi meter bulat; `null` bila tidak sah. */
export function parseKilometres(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const meters = Math.round(Number(normalized) * METERS_PER_KM);
  return meters > 0 && meters <= MAX_METERS ? meters : null;
}
