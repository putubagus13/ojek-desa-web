import { http, HttpResponse } from 'msw';
import type { components } from '@/lib/api/schema';
import { apiUrl, server } from './server';

export type OrderCard = components['schemas']['OrderListResponseDto']['data'][number];

export const minutesAgo = (minutes: number): string =>
  new Date(Date.now() - minutes * 60_000).toISOString();

export const order = (overrides: Partial<OrderCard> = {}): OrderCard => ({
  id: 'o-1',
  code: '261207-027',
  dailyNumber: 27,
  service: 'OJEK',
  status: 'NEW',
  statusChangedAt: minutesAgo(5),
  customer: { id: 'c-sari', name: 'Sari Dewi', phone: '6281234567890' },
  pickup: { landmarkId: 'l-pasar', text: 'Pasar Desa', zoneId: 'z-a', lat: null, lng: null },
  drop: { landmarkId: 'l-sd', text: 'SD Negeri', lat: null, lng: null },
  distanceMeters: 5200,
  fare: 17500,
  isOutOfZone: false,
  estPurchase: null,
  prepayRequired: false,
  prepaidConfirmed: false,
  locked: false,
  scheduledAt: null,
  note: null,
  alert: null,
  driver: null,
  round: null,
  createdAt: minutesAgo(10),
  ...overrides,
});

export type Detail = OrderCard & {
  cancelReason: string | null;
  rating: number | null;
  createdBy: { id: string; name: string };
  driverPhone: string | null;
};

export const detail = (overrides: Partial<Detail> = {}): Detail => ({
  ...order(),
  cancelReason: null,
  rating: null,
  createdBy: { id: 'u-sari', name: 'Sari' },
  driverPhone: null,
  ...overrides,
});

const FINISHED = ['COMPLETED', 'CANCELLED'];

export const pageOf = (data: OrderCard[], total = data.length) =>
  HttpResponse.json({ data, meta: { page: 1, pageSize: 100, total, totalPages: 1 } });

/** Daftar order palsu yang menyaring menurut `status`, seperti API. Mengembalikan URL yang diminta. */
export function mockOrders(orders: OrderCard[] = []): URL[] {
  const requests: URL[] = [];
  server.use(
    http.get(apiUrl('/orders'), ({ request }) => {
      const url = new URL(request.url);
      requests.push(url);
      const wanted = url.searchParams.get('status')?.split(',') ?? [];
      return pageOf(orders.filter((item) => wanted.includes(item.status)));
    }),
  );
  return requests;
}

export const isFinishedRequest = (url: URL): boolean =>
  url.searchParams.get('status') === FINISHED.join(',');
