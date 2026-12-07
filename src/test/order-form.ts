import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { mockSignedIn, ownerUser, type User } from './fixtures';
import { landmark, zone } from './master-data';
import { detail } from './orders';
import { apiUrl, server } from './server';

export const quoteResult = {
  service: 'OJEK',
  distanceMeters: 5200,
  distanceSource: 'LANDMARKS',
  route: null,
  fare: 17500,
  isOutOfZone: false,
  breakdown: { billableKm: 6, source: 'TABLE', rawFare: 17500, roundingStep: 500 },
  talangan: null as { fee: number; limit: number } | null,
};

export const customer = {
  id: 'c-sari',
  phone: '6281234567890',
  name: 'Sari Dewi',
  mustPrepay: false,
  note: null as string | null,
  createdAt: '2026-12-01T00:00:00.000Z',
};

interface Options {
  user?: User;
  customers?: (typeof customer)[];
  talangan?: { fee: number; limit: number };
}

/** Semua yang diminta form order; mengembalikan badan `POST /orders` yang diterima. */
export function mockOrderForm({ user = ownerUser, customers = [], talangan }: Options = {}) {
  const bodies: unknown[] = [];
  const created = detail({ id: 'o-baru', dailyNumber: 28 });
  mockSignedIn(user);
  server.use(
    http.get(apiUrl('/landmarks'), () =>
      HttpResponse.json({ data: [landmark({}), landmark({ id: 'l-sd', name: 'SD Negeri' })] }),
    ),
    http.get(apiUrl('/zones'), () => HttpResponse.json({ data: [zone({})] })),
    http.get(apiUrl('/customers'), () =>
      HttpResponse.json({
        data: customers,
        meta: { page: 1, pageSize: 5, total: customers.length, totalPages: 1 },
      }),
    ),
    http.post(apiUrl('/tariff/quote'), () =>
      HttpResponse.json({ data: { ...quoteResult, talangan: talangan ?? null } }),
    ),
    http.post(apiUrl('/orders'), async ({ request }) => {
      bodies.push(await request.json());
      return HttpResponse.json({ data: created }, { status: 201 });
    }),
    http.get(apiUrl('/orders/o-baru'), () => HttpResponse.json({ data: created })),
    http.get(apiUrl('/orders/o-baru/events'), () => HttpResponse.json({ data: [] })),
    http.get(apiUrl('/orders/o-baru/messages'), () =>
      HttpResponse.json({
        data: [{ type: 'CONFIRMATION', title: 'Konfirmasi tarif', text: 'Halo Kak Sari, #028' }],
      }),
    ),
  );
  return bodies;
}

/** Panel yang formnya sudah siap (zona waktu sudah dimuat). */
export async function panel(): Promise<HTMLElement> {
  const dialog = await screen.findByRole('dialog');
  await within(dialog).findByLabelText('Nomor WA');
  return dialog;
}

export async function pick(form: HTMLElement, label: string, option: string): Promise<void> {
  await within(form).findAllByRole('option', { name: option });
  await userEvent.selectOptions(within(form).getByLabelText(label), option);
}

export async function type(form: HTMLElement, label: string, text: string): Promise<void> {
  await userEvent.type(within(form).getByLabelText(label), text);
}

export const save = (form: HTMLElement): Promise<void> =>
  userEvent.click(within(form).getByRole('button', { name: 'Simpan order' }));

/** Isian minimum yang sah: nomor dan dua patokan. */
export async function fillBasics(form: HTMLElement): Promise<void> {
  await type(form, 'Nomor WA', '081234567890');
  await pick(form, 'Jemput', 'Pasar Desa');
  await pick(form, 'Tujuan', 'SD Negeri');
}
