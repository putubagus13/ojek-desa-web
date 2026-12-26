import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { choose } from '@/test/choose';
import { detail, detailPanel, mockDetail } from '@/test/order-detail';
import { PIN, PIN2, mockMapLinks, mockRouteDistance, pasteInto } from '@/test/order-form';
import { renderApp } from '@/test/render-app';

async function openEdit(): Promise<HTMLElement> {
  const panel = await detailPanel();
  await userEvent.click(await within(panel).findByRole('button', { name: 'Ubah' }));
  const dialog = await screen.findByRole('dialog', { name: 'Ubah order #027' });
  await within(dialog).findByLabelText('Jemput');
  return dialog;
}

const submit = (dialog: HTMLElement) =>
  userEvent.click(within(dialog).getByRole('button', { name: 'Simpan perubahan' }));

describe('ubah order', () => {
  it('isian lama sudah terpilih, dan hanya perubahan yang dikirim', async () => {
    const writes = mockDetail({ order: detail() });
    renderApp('/orders/o-1');
    const dialog = await openEdit();
    expect(within(dialog).getByLabelText('Jemput')).toHaveTextContent('Pasar Desa');
    expect(within(dialog).getByLabelText('Tujuan')).toHaveTextContent('SD Negeri');

    await userEvent.type(within(dialog).getByLabelText('Catatan (opsional)'), 'Pagar hijau');
    await submit(dialog);

    await vi.waitFor(() =>
      expect(writes).toEqual([
        { method: 'PATCH', path: '/orders/o-1', body: { note: 'Pagar hijau' } },
      ]),
    );
  });

  it('mengganti tujuan', async () => {
    const writes = mockDetail({ order: detail() });
    renderApp('/orders/o-1');
    const dialog = await openEdit();

    await choose(within(dialog).getByLabelText('Tujuan'), 'Balai Desa');
    await submit(dialog);

    await vi.waitFor(() =>
      expect(writes[0]?.body).toEqual({
        pickup: { landmarkId: 'l-pasar' },
        drop: { landmarkId: 'l-balai' },
      }),
    );
  });

  it('memperingatkan bahwa order terkonfirmasi perlu dikonfirmasi ulang', async () => {
    mockDetail({ order: detail({ status: 'CONFIRMED' }) });
    renderApp('/orders/o-1');

    const dialog = await openEdit();

    expect(dialog).toHaveTextContent('dikonfirmasi ulang');
  });

  it('tanpa perubahan tidak mengirim apa pun', async () => {
    const writes = mockDetail({ order: detail() });
    renderApp('/orders/o-1');
    const dialog = await openEdit();

    await submit(dialog);

    expect(await screen.findByText('Tidak ada yang berubah')).toBeInTheDocument();
    expect(writes).toEqual([]);
  });
});

describe('ubah order berpin', () => {
  const NEW_LINK = 'https://maps.google.com/?q=-5.241,105.83';
  const pinned = () =>
    detail({
      pickup: { landmarkId: null, text: 'Depan rumah', zoneId: 'z-a', ...PIN },
      drop: { landmarkId: 'l-sd', text: 'SD Negeri', lat: null, lng: null },
      distanceMeters: 4200,
    });

  it('form terisi pin dan jarak lama; mengubah catatan saja tidak mengirim rute', async () => {
    const writes = mockDetail({ order: pinned() });
    // Jawaban yang menyimpang: bila form menghitung ulang sendiri, km berubah dan rute ikut terkirim.
    const distances = mockRouteDistance(9999);
    renderApp('/orders/o-1');
    const dialog = await openEdit();
    expect(within(dialog).getByText('Titik peta terpasang')).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Jarak (km)')).toHaveValue('4,2');

    await userEvent.type(within(dialog).getByLabelText('Catatan (opsional)'), 'Pagar hijau');
    await new Promise((resolve) => setTimeout(resolve, 300));
    await submit(dialog);

    await vi.waitFor(() =>
      expect(writes).toEqual([
        { method: 'PATCH', path: '/orders/o-1', body: { note: 'Pagar hijau' } },
      ]),
    );
    expect(distances.length).toBeLessThanOrEqual(1);
  });

  it('mengganti link: badan PATCH memuat pin baru dan jarak baru', async () => {
    const writes = mockDetail({ order: pinned() });
    mockMapLinks({ ...PIN2, text: 'Jalan Baru' });
    mockRouteDistance(2500);
    renderApp('/orders/o-1');
    const dialog = await openEdit();

    await userEvent.clear(within(dialog).getByLabelText('Alamat jemput'));
    await pasteInto(dialog, 'Alamat jemput', NEW_LINK);
    await vi.waitFor(() => expect(within(dialog).getByLabelText('Jarak (km)')).toHaveValue('2,5'));
    await submit(dialog);

    await vi.waitFor(() =>
      expect(writes[0]?.body).toEqual({
        pickup: { text: 'Jalan Baru', zoneId: 'z-a', ...PIN2 },
        drop: { landmarkId: 'l-sd' },
        distanceMeters: 2500,
      }),
    );
  });
});
