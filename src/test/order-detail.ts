import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { mockSignedIn, ownerUser, type User } from './fixtures';
import { landmark, zone } from './master-data';
import { customer } from './order-form';
import { detail, order, pageOf, type Detail } from './orders';
import { apiUrl, server } from './server';

export { detail };

export interface Write {
  method: string;
  path: string;
  body: unknown;
}

/**
 * Server palsu untuk panel detail. `current` bisa diganti test untuk meniru keadaan sesudah aksi.
 * Mengembalikan semua permintaan tulis yang diterima.
 */
export function mockDetail(current: { order: Detail }, user: User = ownerUser): Write[] {
  const writes: Write[] = [];
  const record = async ({ request }: { request: Request }): Promise<Response> => {
    const raw = await request.text();
    const path = new URL(request.url).pathname.replace('/api/v1', '');
    writes.push({ method: request.method, path, body: raw ? JSON.parse(raw) : null });
    return HttpResponse.json({ data: current.order });
  };
  mockSignedIn(user);
  server.use(
    http.get(apiUrl('/orders/o-1'), () => HttpResponse.json({ data: current.order })),
    http.get(apiUrl('/orders/o-1/messages'), () =>
      HttpResponse.json({
        data: [{ type: 'CONFIRMATION', title: 'Konfirmasi tarif', text: 'Halo Kak Sari, #027' }],
      }),
    ),
    http.get(apiUrl('/orders/o-1/events'), () =>
      HttpResponse.json({
        data: [
          {
            id: 'e-1',
            fromStatus: null,
            toStatus: 'NEW',
            actorType: 'ADMIN',
            actor: { id: 'u-sari', name: 'Sari' },
            note: 'Order dibuat',
            createdAt: '2026-12-07T07:30:00.000Z',
          },
        ],
      }),
    ),
    http.get(apiUrl('/landmarks'), () =>
      HttpResponse.json({
        data: [
          landmark({}),
          landmark({ id: 'l-sd', name: 'SD Negeri' }),
          landmark({ id: 'l-balai', name: 'Balai Desa' }),
        ],
      }),
    ),
    http.get(apiUrl('/zones'), () => HttpResponse.json({ data: [zone({})] })),
    http.get(apiUrl('/customers'), () =>
      HttpResponse.json({
        data: [customer],
        meta: { page: 1, pageSize: 5, total: 1, totalPages: 1 },
      }),
    ),
    http.get(apiUrl('/orders'), () =>
      pageOf([order(), order({ id: 'o-0', dailyNumber: 4, status: 'COMPLETED' })]),
    ),
    http.post(apiUrl('/tariff/quote'), () => new HttpResponse(null, { status: 500 })),
    http.post(apiUrl('/orders/o-1/confirm'), record),
    http.post(apiUrl('/orders/o-1/mark-prepaid'), record),
    http.post(apiUrl('/orders/o-1/cancel'), record),
    http.patch(apiUrl('/orders/o-1'), record),
    http.patch(apiUrl('/customers/c-sari'), record),
  );
  return writes;
}

/** Panel yang datanya sudah dimuat. */
export async function detailPanel(): Promise<HTMLElement> {
  await screen.findByRole('heading', { name: 'Order #027' });
  return screen.getByRole('dialog', { name: 'Order #027' });
}
