import { http, HttpResponse } from 'msw';
import type { components } from '@/lib/api/schema';
import { minutesAgo } from './orders';
import { apiUrl, server } from './server';

export type LiveDriver = components['schemas']['LiveDriversResponseDto']['data'][number];
export type Driver = components['schemas']['DriverResponseDto']['data'];

export const KAJA = { id: 'z-a', code: 'A', name: 'Dusun Kaja' };
export const KELOD = { id: 'z-b', code: 'B', name: 'Dusun Kelod' };

export const liveDriver = (overrides: Partial<LiveDriver> = {}): LiveDriver => ({
  id: 'd-wayan',
  name: 'Wayan',
  vehicle: 'Honda Beat',
  plate: 'DK 1234 AB',
  photoUrl: null,
  workStatus: 'READY',
  zone: KAJA,
  headingToZone: false,
  readySince: minutesAgo(12),
  waitingMinutes: 12,
  lastActivityAt: minutesAgo(1),
  todayOrders: 3,
  ...overrides,
});

export function mockLiveDrivers(drivers: LiveDriver[]): void {
  server.use(http.get(apiUrl('/drivers/live'), () => HttpResponse.json({ data: drivers })));
}

export const driver = (overrides: Partial<Driver> = {}): Driver => ({
  id: 'd-wayan',
  name: 'Wayan',
  phone: '6281234567890',
  vehicle: 'Honda Beat',
  plate: 'DK 1234 AB',
  photoUrl: null,
  accountStatus: 'ACTIVE',
  workStatus: 'OFF',
  zone: null,
  linked: true,
  activationExpiresAt: null,
  lastActivityAt: null,
  createdAt: minutesAgo(60),
  ...overrides,
});

/** Daftar driver palsu; mengembalikan URL yang diminta. */
export function mockDrivers(drivers: Driver[]): URL[] {
  const requests: URL[] = [];
  server.use(
    http.get(apiUrl('/drivers'), ({ request }) => {
      requests.push(new URL(request.url));
      const meta = { page: 1, pageSize: 20, total: drivers.length, totalPages: 1 };
      return HttpResponse.json({ data: drivers, meta });
    }),
  );
  return requests;
}

export function mockDriver(current: () => Driver): void {
  server.use(
    http.get(apiUrl(`/drivers/${current().id}`), () => HttpResponse.json({ data: current() })),
  );
}
