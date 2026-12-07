import { http, HttpResponse } from 'msw';
import { mockSignedIn, ownerUser } from './fixtures';
import { landmark } from './master-data';
import { apiUrl, server } from './server';

const item = (key: string, value: unknown, group: string, unit: string | null = null) => ({
  key,
  value,
  default: value,
  isDefault: true,
  group,
  description: `Penjelasan ${key}`,
  unit,
  updatedAt: null,
  updatedByName: null,
});

export const SETTINGS = [
  item('tariff.kmFares', [10000, 10000], 'tariff', 'rupiah per km'),
  item('tariff.talanganFee', 2000, 'tariff', 'rupiah'),
  item('dispatch.windowSec', 30, 'dispatch', 'detik'),
  item('dispatch.fastAssignSec', 10, 'dispatch', 'detik'),
  item('service.openAt', '05:30', 'service'),
  item('app.timezone', 'Asia/Jakarta', 'app'),
];

/** Mengembalikan badan permintaan simpan yang diterima server palsu. */
export function mockSettings(): unknown[] {
  const bodies: unknown[] = [];
  mockSignedIn(ownerUser);
  server.use(
    http.get(apiUrl('/settings'), () => HttpResponse.json({ data: SETTINGS })),
    http.put(apiUrl('/settings'), async ({ request }) => {
      bodies.push(await request.json());
      return HttpResponse.json({ data: SETTINGS });
    }),
    http.get(apiUrl('/landmarks'), () =>
      HttpResponse.json({ data: [landmark({}), landmark({ id: 'l-sd', name: 'SD Negeri' })] }),
    ),
  );
  return bodies;
}
