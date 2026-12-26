import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { apiError } from '@/test/fixtures';
import {
  PIN,
  PIN2,
  fillBasics,
  mockMapLinks,
  mockOrderForm,
  mockRouteDistance,
  panel,
  pasteInto,
  pick,
  quoteResult,
  save,
  type,
} from '@/test/order-form';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

const LINK_A = 'https://maps.google.com/?q=-5.230958,105.820786';
const LINK_B = 'https://maps.google.com/?q=-5.241,105.83';
const POINTS: Record<string, { lat: number; lng: number; text: string }> = {
  [LINK_A]: { ...PIN, text: 'Jalan Raya A' },
  [LINK_B]: { ...PIN2, text: 'Pasar B' },
};
const byUrl = (url: string) => POINTS[url] ?? { ...PIN, text: 'Lainnya' };
const KM = 'Jarak (km)';
const AUTO_NOTE = 'Jarak dihitung otomatis (motor). Boleh diubah.';

/** Form dengan jemput titik bebas berzona; tujuan dipilih test. */
async function openForm(drop: string): Promise<HTMLElement> {
  renderApp('/orders/new');
  const form = await panel();
  await type(form, 'Nomor WA', '081234567890');
  await pick(form, 'Jemput', 'Titik bebas');
  await pick(form, 'Zona jemput', 'A · Dusun Kaja');
  await pick(form, 'Tujuan', drop);
  return form;
}

const kmInput = (form: HTMLElement) => within(form).getByLabelText(KM);
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('jarak otomatis dari titik peta', () => {
  it('dua titik berpin: km terisi, tarif dihitung, dan jarak ikut dalam order', async () => {
    const bodies = mockOrderForm();
    mockMapLinks(byUrl);
    const distances = mockRouteDistance(1108);
    const quotes: unknown[] = [];
    server.use(
      http.post(apiUrl('/tariff/quote'), async ({ request }) => {
        quotes.push(await request.json());
        return HttpResponse.json({ data: quoteResult });
      }),
    );
    const form = await openForm('Titik bebas');

    await pasteInto(form, 'Alamat jemput', LINK_A);
    await pasteInto(form, 'Alamat tujuan', LINK_B);

    await vi.waitFor(() => expect(kmInput(form)).toHaveValue('1,108'));
    expect(distances).toEqual([{ from: PIN, to: PIN2 }]);
    expect(within(form).getByText(AUTO_NOTE)).toBeInTheDocument();
    await vi.waitFor(() =>
      expect(quotes).toContainEqual(expect.objectContaining({ distanceMeters: 1108 })),
    );
    await save(form);
    await vi.waitFor(() => expect(bodies[0]).toMatchObject({ distanceMeters: 1108 }));
  });

  it('pin dan patokan: ujung patokan dikirim sebagai landmarkId', async () => {
    mockOrderForm();
    mockMapLinks(byUrl);
    const distances = mockRouteDistance(2400);
    const form = await openForm('SD Negeri');

    await pasteInto(form, 'Alamat jemput', LINK_A);

    await vi.waitFor(() => expect(kmInput(form)).toHaveValue('2,4'));
    expect(distances).toEqual([{ from: PIN, to: { landmarkId: 'l-sd' } }]);
  });

  it('dua patokan: jarak dari tabel, /route-distances tidak dipanggil', async () => {
    mockOrderForm();
    const distances = mockRouteDistance(1108);
    renderApp('/orders/new');
    const form = await panel();

    await fillBasics(form);

    expect(await within(form).findByRole('status', { name: 'Perkiraan tarif' })).toBeVisible();
    expect(distances).toEqual([]);
  });

  it('km manual bertahan; link baru menimpanya dengan jarak baru', async () => {
    mockOrderForm();
    mockMapLinks(byUrl);
    mockRouteDistance((index) => (index === 0 ? 1108 : 4500));
    const form = await openForm('SD Negeri');
    await pasteInto(form, 'Alamat jemput', LINK_A);
    await vi.waitFor(() => expect(kmInput(form)).toHaveValue('1,108'));

    await userEvent.clear(kmInput(form));
    await userEvent.type(kmInput(form), '2');
    await pause(300);
    expect(kmInput(form)).toHaveValue('2');

    await userEvent.clear(within(form).getByLabelText('Alamat jemput'));
    await pasteInto(form, 'Alamat jemput', LINK_B);
    await vi.waitFor(() => expect(kmInput(form)).toHaveValue('4,5'));
  });

  it('jawaban lama yang terlambat tidak menimpa jawaban yang lebih baru', async () => {
    mockOrderForm();
    mockMapLinks(byUrl);
    mockRouteDistance(async (index) => {
      if (index === 0) await delay(400);
      return index === 0 ? 1000 : 2000;
    });
    const form = await openForm('SD Negeri');

    await pasteInto(form, 'Alamat jemput', LINK_A);
    await userEvent.clear(within(form).getByLabelText('Alamat jemput'));
    await pasteInto(form, 'Alamat jemput', LINK_B);

    await vi.waitFor(() => expect(kmInput(form)).toHaveValue('2'));
    await pause(700);
    expect(kmInput(form)).toHaveValue('2');
  });

  it('gateway tidak tersedia (422): toast pesan API, km tetap bisa diketik', async () => {
    mockOrderForm();
    mockMapLinks(byUrl);
    server.use(
      http.post(apiUrl('/route-distances'), () =>
        apiError(
          422,
          'AUTO_DISTANCE_UNAVAILABLE',
          'Jarak otomatis hanya tersedia dengan gateway peta. Isi jarak secara manual.',
        ),
      ),
    );
    const form = await openForm('SD Negeri');

    await pasteInto(form, 'Alamat jemput', LINK_A);

    expect(
      await screen.findByText(
        'Jarak otomatis hanya tersedia dengan gateway peta. Isi jarak secara manual.',
      ),
    ).toBeInTheDocument();
    await userEvent.type(kmInput(form), '3');
    expect(kmInput(form)).toHaveValue('3');
    expect(within(form).queryByText(AUTO_NOTE)).toBeNull();
  });
});
