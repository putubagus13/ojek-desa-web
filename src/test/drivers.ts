import { http, HttpResponse } from 'msw';
import type { components } from '@/lib/api/schema';
import { minutesAgo } from './orders';
import { apiUrl, server } from './server';

export type LiveDriver = components['schemas']['LiveDriversResponseDto']['data'][number];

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
