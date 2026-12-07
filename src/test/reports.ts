import { http, HttpResponse } from 'msw';
import type { components } from '@/lib/api/schema';
import { apiUrl, server } from './server';

type Daily = components['schemas']['DailyReportResponseDto']['data'];
type Drivers = components['schemas']['DriversReportResponseDto']['data'];
type Shifts = components['schemas']['ShiftsReportResponseDto']['data'];

const range = { from: '2026-12-01', to: '2026-12-07', timeZone: 'Asia/Jakarta' };

export const dailyReport: Daily = {
  date: '2026-12-07',
  timeZone: 'Asia/Jakarta',
  totals: { orders: 12, completed: 9, cancelled: 2, inProgress: 1, completedFare: 135_000 },
  byStatus: {
    NEW: 0,
    CONFIRMED: 0,
    WAITING_DRIVER: 0,
    ASSIGNED: 1,
    HEADING_PICKUP: 0,
    ON_TRIP: 0,
    COMPLETED: 9,
    CANCELLED: 2,
  },
  byService: { OJEK: 8, ANTAR: 3, TITIP: 1, MAKAN: 0, SEKOLAH: 0 },
  byHour: Array.from({ length: 24 }, (_, hour) => ({ hour, orders: hour === 7 ? 5 : 0 })),
  byZone: [{ zoneId: 'z-a', code: 'A', name: 'Dusun Kaja', orders: 12 }],
};

const driversReport: Drivers = {
  ...range,
  drivers: [
    {
      driverId: 'd-wayan',
      name: 'Wayan',
      plate: 'DK 1000 AB',
      orders: 7,
      completed: 6,
      cancelledByDriver: 1,
      ratingAverage: 4.5,
      ratingCount: 2,
      interests: 9,
      avgResponseSec: 65,
    },
  ],
};

const shiftsReport: Shifts = {
  ...range,
  slowConfirmMin: 5,
  shifts: [
    {
      shiftId: 's-1',
      user: { id: 'u-sari', name: 'Sari' },
      startedAt: '2026-12-07T01:00:00.000Z',
      endedAt: null,
      lateMinutes: 0,
      ordersCreated: 11,
      confirmedOrders: 10,
      avgConfirmSec: null,
      slowConfirmations: 3,
    },
  ],
};

/** Server laporan palsu; mengembalikan query string setiap permintaan. */
export function mockReports(): string[] {
  const queries: string[] = [];
  const reply =
    (data: unknown) =>
    ({ request }: { request: Request }) => {
      const url = new URL(request.url);
      queries.push(`${url.pathname.split('/').at(-1)}${url.search}`);
      return HttpResponse.json({ data });
    };
  server.use(
    http.get(apiUrl('/reports/daily'), reply(dailyReport)),
    http.get(apiUrl('/reports/drivers'), reply(driversReport)),
    http.get(apiUrl('/reports/shifts'), reply(shiftsReport)),
  );
  return queries;
}
