import type { Order } from './api';

export type OrderStatus = Order['status'];

export const ACTIVE_STATUSES: readonly OrderStatus[] = [
  'NEW',
  'CONFIRMED',
  'WAITING_DRIVER',
  'ASSIGNED',
  'HEADING_PICKUP',
  'ON_TRIP',
];

export const FINISHED_STATUSES: readonly OrderStatus[] = ['COMPLETED', 'CANCELLED'];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  NEW: 'Baru',
  CONFIRMED: 'Dikonfirmasi',
  WAITING_DRIVER: 'Mencari driver',
  ASSIGNED: 'Dapat driver',
  HEADING_PICKUP: 'Menuju jemput',
  ON_TRIP: 'Dalam perjalanan',
  COMPLETED: 'Selesai',
  CANCELLED: 'Batal',
};

/** Selesai dan batal digabung supaya semua kolom muat di layar laptop. */
export const BOARD_COLUMNS: readonly { title: string; statuses: readonly OrderStatus[] }[] = [
  ...ACTIVE_STATUSES.map((status) => ({ title: STATUS_LABEL[status], statuses: [status] })),
  { title: 'Selesai & batal', statuses: FINISHED_STATUSES },
];

const MS_PER_MINUTE = 60_000;

/** Tanggal `YYYY-MM-DD` menurut `app.timezone`, bentuk yang diminta filter `date` API. */
export function todayIn(timeZone: string, now: Date): string {
  // Lokal `en-CA` menulis tanggal dengan urutan ISO.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function minutesSince(iso: string, now: number): number {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / MS_PER_MINUTE));
}

export function groupByColumn(orders: readonly Order[]) {
  return BOARD_COLUMNS.map(({ title, statuses }) => {
    const finished = statuses === FINISHED_STATUSES;
    const inColumn = orders.filter((item) => statuses.includes(item.status));
    // Aktif: paling lama menunggu di atas. Selesai: paling baru di atas.
    inColumn.sort((a, b) => a.statusChangedAt.localeCompare(b.statusChangedAt));
    return { title, orders: finished ? inColumn.reverse() : inColumn };
  });
}

/** `27` → `#027`, sama seperti di bot dan teks ke customer. */
export const formatOrderNumber = (dailyNumber: number): string =>
  `#${String(dailyNumber).padStart(3, '0')}`;

export const RATING_SCALE = [1, 2, 3, 4, 5] as const;

const EDITABLE: readonly OrderStatus[] = ['NEW', 'CONFIRMED'];
const CANCELLABLE: readonly OrderStatus[] = [
  'NEW',
  'CONFIRMED',
  'WAITING_DRIVER',
  'ASSIGNED',
  'HEADING_PICKUP',
];

/** Tombol yang ditawarkan; mengikuti aturan status backend, yang tetap menjadi penentu. */
export function orderActions({ status, locked }: Pick<Order, 'status' | 'locked'>) {
  return {
    confirm: status === 'NEW' && !locked,
    markPrepaid: locked && EDITABLE.includes(status),
    edit: EDITABLE.includes(status),
    cancel: CANCELLABLE.includes(status),
  };
}
