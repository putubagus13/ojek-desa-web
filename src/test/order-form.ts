import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { choose } from './choose';
import { mockSignedIn, ownerUser, type User } from './fixtures';
import { landmark, zone } from './master-data';
import { detail } from './orders';
import { apiUrl, server } from './server';

/** Sama dengan "3,5" km yang diketik test lama; jarak otomatis tidak mengubah nilainya. */
export const DEFAULT_ROUTE_METERS = 3500;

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
    // Jarak otomatis bernilai tetap, kecuali test memasang `mockRouteDistance` sendiri.
    http.post(apiUrl('/route-distances'), () =>
      HttpResponse.json({ data: { distanceMeters: DEFAULT_ROUTE_METERS } }),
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

export const pick = (form: HTMLElement, label: string, option: string): Promise<void> =>
  choose(within(form).getByLabelText(label), option);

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

export const PIN = { lat: -5.230958, lng: 105.820786 };
export const PIN2 = { lat: -5.241, lng: 105.83 };

interface MapLinkResult {
  lat: number;
  lng: number;
  text: string | null;
}

/** `POST /map-links/resolve` palsu; mengembalikan badan permintaan yang diterima (hanya `{ url }`). */
export function mockMapLinks(
  result: MapLinkResult | ((url: string) => MapLinkResult) = {
    ...PIN,
    text: 'Jalan Raya Karang Anyar, Lampung Timur',
  },
): unknown[] {
  const bodies: unknown[] = [];
  server.use(
    http.post(apiUrl('/map-links/resolve'), async ({ request }) => {
      const body = (await request.json()) as { url: string };
      bodies.push(body);
      return HttpResponse.json({ data: typeof result === 'function' ? result(body.url) : result });
    }),
  );
  return bodies;
}

type DistanceAnswer = number | ((index: number) => Promise<number> | number);

/** `POST /route-distances` palsu; `answer` boleh fungsi per permintaan (urutan 0, 1, …). Mengembalikan badan yang diterima. */
export function mockRouteDistance(answer: DistanceAnswer = DEFAULT_ROUTE_METERS): unknown[] {
  const bodies: unknown[] = [];
  server.use(
    http.post(apiUrl('/route-distances'), async ({ request }) => {
      const index = bodies.push(await request.json()) - 1;
      const meters = typeof answer === 'number' ? answer : await answer(index);
      return HttpResponse.json({ data: { distanceMeters: meters } });
    }),
  );
  return bodies;
}

/** Menempel `text` ke isian lalu memindahkan fokus, seperti admin yang menyalin dari WhatsApp. */
export async function pasteInto(form: HTMLElement, label: string, text: string): Promise<void> {
  await userEvent.click(within(form).getByLabelText(label));
  await userEvent.paste(text);
  await userEvent.tab();
}
