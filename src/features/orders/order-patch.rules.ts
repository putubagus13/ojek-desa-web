import type { Order, UpdateOrderBody } from './api';
import { FREE_POINT, isoToZonedLocal, toOrderBody, type OrderForm } from './order-form.rules';

const METERS_PER_KM = 1000;
const ROUTE_FIELDS = [
  'pickupId',
  'pickupText',
  'pickupZoneId',
  'dropId',
  'dropText',
  'kilometres',
] as const;

export function formFromOrder(order: Order, timeZone: string): OrderForm {
  const { pickup, drop } = order;
  const free = !pickup.landmarkId || !drop.landmarkId;
  return {
    // Order MAKAN/SEKOLAH belum bisa dibuat (M2).
    service: order.service as OrderForm['service'],
    phone: order.customer.phone,
    name: order.customer.name ?? '',
    pickupId: pickup.landmarkId ?? FREE_POINT,
    pickupText: pickup.landmarkId ? '' : pickup.text,
    pickupZoneId: pickup.zoneId,
    dropId: drop.landmarkId ?? FREE_POINT,
    dropText: drop.landmarkId ? '' : drop.text,
    kilometres: free ? String(order.distanceMeters / METERS_PER_KM).replace('.', ',') : '',
    scheduledAt: order.scheduledAt ? isoToZonedLocal(order.scheduledAt, timeZone) : '',
    note: order.note ?? '',
    estPurchase: order.estPurchase === null ? '' : String(order.estPurchase),
  };
}

/** Hanya yang diubah admin; jemput, tujuan, dan jarak selalu bersamaan (syarat API). */
export function toOrderPatch(
  before: OrderForm,
  after: OrderForm,
  timeZone: string,
): UpdateOrderBody {
  const changed = (field: keyof OrderForm) => before[field].trim() !== after[field].trim();
  const { pickup, drop, distanceMeters, scheduledAt, note, estPurchase } = toOrderBody(
    after,
    timeZone,
  );
  const route = { pickup, drop, ...(distanceMeters !== undefined && { distanceMeters }) };
  return {
    ...(changed('service') && { service: after.service }),
    ...(ROUTE_FIELDS.some(changed) && route),
    ...(changed('scheduledAt') && { scheduledAt: scheduledAt ?? null }),
    ...(changed('note') && { note: note ?? null }),
    ...(after.service === 'TITIP' &&
      changed('estPurchase') && { estPurchase: estPurchase ?? null }),
  };
}
