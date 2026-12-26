import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { apiError } from '@/test/fixtures';
import {
  PIN,
  mockMapLinks,
  mockOrderForm,
  panel,
  pasteInto,
  pick,
  save,
  type,
} from '@/test/order-form';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

const LINK = 'https://maps.google.com/?q=-5.230958,105.820786';
const ADDRESS = 'Jalan Raya Karang Anyar, Lampung Timur';
const ADDRESS_LABEL = 'Alamat jemput';
const PINNED_STATUS = 'Titik peta terpasang';
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const MISSING_STATUS = 'Alamat tidak ditemukan dari peta, ketik alamatnya';

/** Form dengan jemput titik bebas berzona dan tujuan patokan, siap menerima link. */
async function openPickupForm(): Promise<HTMLElement> {
  renderApp('/orders/new');
  const form = await panel();
  await type(form, 'Nomor WA', '081234567890');
  await pick(form, 'Jemput', 'Titik bebas');
  await pick(form, 'Zona jemput', 'A · Dusun Kaja');
  await pick(form, 'Tujuan', 'SD Negeri');
  await type(form, 'Jarak (km)', '3,5');
  return form;
}

describe('isian alamat menerima link peta', () => {
  it('mengisi alamat dari hasil API dan mengirim koordinatnya saat disimpan', async () => {
    const bodies = mockOrderForm();
    mockMapLinks();
    const form = await openPickupForm();

    await pasteInto(form, ADDRESS_LABEL, LINK);

    await vi.waitFor(() => expect(within(form).getByLabelText(ADDRESS_LABEL)).toHaveValue(ADDRESS));
    expect(within(form).getByText(PINNED_STATUS)).toBeInTheDocument();
    await save(form);
    await vi.waitFor(() =>
      expect(bodies[0]).toMatchObject({
        pickup: { text: ADDRESS, zoneId: 'z-a', ...PIN },
        drop: { landmarkId: 'l-sd' },
      }),
    );
  });

  it('pesan WhatsApp utuh: hanya link yang dikirim ke API', async () => {
    mockOrderForm();
    const requests = mockMapLinks();
    const form = await openPickupForm();

    await pasteInto(form, ADDRESS_LABEL, `Lokasi saya: ${LINK} makasih ya`);

    await vi.waitFor(() => expect(requests).toEqual([{ url: LINK }]));
  });

  it('alamat tidak ditemukan: isian kosong, ada petunjuk, koordinat tetap terkirim', async () => {
    const bodies = mockOrderForm();
    mockMapLinks({ ...PIN, text: null });
    const form = await openPickupForm();

    await pasteInto(form, ADDRESS_LABEL, LINK);

    expect(await within(form).findByText(MISSING_STATUS)).toBeInTheDocument();
    expect(within(form).getByLabelText(ADDRESS_LABEL)).toHaveValue('');
    await userEvent.type(within(form).getByLabelText(ADDRESS_LABEL), 'Gang Mawar');
    await save(form);
    await vi.waitFor(() =>
      expect(bodies[0]).toMatchObject({ pickup: { text: 'Gang Mawar', ...PIN } }),
    );
  });

  it('link ditolak API: toast berisi pesan API, isian tetap, tanpa status titik', async () => {
    mockOrderForm();
    server.use(
      http.post(apiUrl('/map-links/resolve'), () =>
        apiError(400, 'MAP_LINK_INVALID', 'Link peta tidak dikenali. Isi alamat secara manual.'),
      ),
    );
    const form = await openPickupForm();

    await pasteInto(form, ADDRESS_LABEL, LINK);

    expect(
      await screen.findByText('Link peta tidak dikenali. Isi alamat secara manual.'),
    ).toBeInTheDocument();
    expect(within(form).getByLabelText(ADDRESS_LABEL)).toHaveValue(LINK);
    expect(within(form).queryByText(PINNED_STATUS)).toBeNull();
    expect(within(form).queryByText(MISSING_STATUS)).toBeNull();
  });

  it('link ditolak (400): berpindah fokus lagi tidak mengirim ulang dan tidak menggandakan toast', async () => {
    mockOrderForm();
    let calls = 0;
    server.use(
      http.post(apiUrl('/map-links/resolve'), () => {
        calls += 1;
        return apiError(
          400,
          'MAP_LINK_INVALID',
          'Link peta tidak dikenali. Isi alamat secara manual.',
        );
      }),
    );
    const form = await openPickupForm();
    await pasteInto(form, ADDRESS_LABEL, LINK);
    await screen.findByText('Link peta tidak dikenali. Isi alamat secara manual.');

    await userEvent.click(within(form).getByLabelText(ADDRESS_LABEL));
    await userEvent.tab();
    await pause(200);

    expect(calls).toBe(1);
  });

  it('"Lepas titik" menghapus pin tetapi teks tetap', async () => {
    const bodies = mockOrderForm();
    mockMapLinks();
    const form = await openPickupForm();
    await pasteInto(form, ADDRESS_LABEL, LINK);
    await within(form).findByText(PINNED_STATUS);

    await userEvent.click(within(form).getByRole('button', { name: 'Lepas titik' }));

    expect(within(form).queryByText(PINNED_STATUS)).toBeNull();
    expect(within(form).getByLabelText(ADDRESS_LABEL)).toHaveValue(ADDRESS);
    await save(form);
    await vi.waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toMatchObject({ pickup: { text: ADDRESS, zoneId: 'z-a' } });
    expect(bodies[0]).not.toHaveProperty('pickup.lat');
    expect(bodies[0]).not.toHaveProperty('pickup.lng');
  });

  it('memilih patokan sesudah link: badan jemput hanya landmarkId', async () => {
    const bodies = mockOrderForm();
    mockMapLinks();
    const form = await openPickupForm();
    await pasteInto(form, ADDRESS_LABEL, LINK);
    await within(form).findByText(PINNED_STATUS);

    await pick(form, 'Jemput', 'Pasar Desa');
    await save(form);

    await vi.waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toMatchObject({
      pickup: { landmarkId: 'l-pasar' },
      drop: { landmarkId: 'l-sd' },
    });
    expect(bodies[0]).not.toHaveProperty('pickup.lat');
  });

  it('link yang sama ditempel dua kali: API dipanggil sekali', async () => {
    mockOrderForm();
    const requests = mockMapLinks();
    const form = await openPickupForm();

    await pasteInto(form, ADDRESS_LABEL, LINK);
    await within(form).findByText(PINNED_STATUS);
    await userEvent.clear(within(form).getByLabelText(ADDRESS_LABEL));
    await pasteInto(form, ADDRESS_LABEL, LINK);

    await vi.waitFor(() => expect(within(form).getByLabelText(ADDRESS_LABEL)).toHaveValue(LINK));
    expect(requests).toHaveLength(1);
  });
});
