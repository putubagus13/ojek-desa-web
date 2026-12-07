import type { Order } from '@/features/orders/api';
import type { components } from '@/lib/api/schema';

export type DriverAction = 'assign' | 'take-over' | 'reassign';
export type DriverStatus = components['schemas']['ManualStatusBodyDto']['status'];

/** Cermin aturan endpoint manual (FR-DSP-04 s.d. 06); namanya sama dengan nama endpoint. */
export function driverAction(
  order: Pick<Order, 'status' | 'locked' | 'round'>,
): DriverAction | null {
  if (order.status === 'ASSIGNED' || order.status === 'HEADING_PICKUP') return 'reassign';
  if (order.locked) return null;
  if (order.status !== 'CONFIRMED' && order.status !== 'WAITING_DRIVER') return null;
  return order.round ? 'take-over' : 'assign';
}

const NEXT_STATUS: Partial<Record<Order['status'], DriverStatus>> = {
  ASSIGNED: 'HEADING_PICKUP',
  HEADING_PICKUP: 'ON_TRIP',
  ON_TRIP: 'COMPLETED',
};

/** Satu langkah maju, sama seperti tombol yang dimiliki driver di bot (FR-DSP-07). */
export const nextDriverStatus = (status: Order['status']): DriverStatus | null =>
  NEXT_STATUS[status] ?? null;
