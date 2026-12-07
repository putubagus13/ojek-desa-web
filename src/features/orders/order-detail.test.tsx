import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { adminUser, apiError } from '@/test/fixtures';
import { detail, detailPanel, mockDetail } from '@/test/order-detail';
import { mockOrders, order } from '@/test/orders';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

const button = (panel: HTMLElement, name: string) => within(panel).queryByRole('button', { name });

describe('detail order', () => {
  it('dibuka dari kartu di papan', async () => {
    mockDetail({ order: detail() });
    mockOrders([order()]);
    renderApp('/');

    await userEvent.click(await screen.findByRole('link', { name: 'Detail order #027' }));

    expect(await detailPanel()).toBeInTheDocument();
  });

  it('menampilkan rincian, driver beserta nomornya, dan riwayat', async () => {
    mockDetail({
      order: detail({
        status: 'ASSIGNED',
        note: 'Dekat warung',
        driver: { id: 'd-1', name: 'Budi', plate: 'BE 1234 AB' },
        driverPhone: '6285500001111',
      }),
    });

    renderApp('/orders/o-1');
    const panel = await detailPanel();

    expect(panel).toHaveTextContent('Dapat driver');
    expect(panel).toHaveTextContent('Pasar Desa → SD Negeri');
    expect(panel).toHaveTextContent('5,2 km · Rp17.500');
    expect(panel).toHaveTextContent('Dekat warung');
    expect(panel).toHaveTextContent('Budi · BE 1234 AB · 6285500001111');
    const history = await within(panel).findByRole('region', { name: 'Riwayat' });
    expect(history).toHaveTextContent('14.30');
    expect(history).toHaveTextContent('Order dibuat');
    expect(history).toHaveTextContent('Sari');
  });

  it('mengonfirmasi lalu memuat ulang keadaan order', async () => {
    const current = { order: detail() };
    const writes = mockDetail(current);
    renderApp('/orders/o-1');
    const panel = await detailPanel();

    current.order = detail({ status: 'CONFIRMED' });
    await userEvent.click(await within(panel).findByRole('button', { name: 'Konfirmasi' }));

    await vi.waitFor(() => expect(button(panel, 'Konfirmasi')).toBeNull());
    expect(writes).toEqual([{ method: 'POST', path: '/orders/o-1/confirm', body: null }]);
  });

  it('order terkunci menawarkan transfer diterima, bukan konfirmasi', async () => {
    const writes = mockDetail({ order: detail({ locked: true, prepayRequired: true }) });
    renderApp('/orders/o-1');
    const panel = await detailPanel();

    const prepaid = await within(panel).findByRole('button', { name: 'Transfer diterima' });
    // Diperiksa sebelum dialog terbuka: di balik dialog, isi panel tersembunyi dari pencarian.
    expect(button(panel, 'Konfirmasi')).toBeNull();
    await userEvent.click(prepaid);
    await userEvent.click(await screen.findByRole('button', { name: 'Ya, sudah diterima' }));

    await vi.waitFor(() =>
      expect(writes).toEqual([{ method: 'POST', path: '/orders/o-1/mark-prepaid', body: null }]),
    );
  });

  it('membatalkan wajib dengan alasan', async () => {
    const writes = mockDetail({ order: detail() });
    renderApp('/orders/o-1');
    const panel = await detailPanel();
    await userEvent.click(await within(panel).findByRole('button', { name: 'Batalkan order' }));
    const dialog = await screen.findByRole('dialog', { name: 'Batalkan order #027?' });

    await userEvent.click(within(dialog).getByRole('button', { name: 'Ya, batalkan' }));
    expect(await within(dialog).findByText('Alasan wajib diisi')).toBeInTheDocument();
    await userEvent.type(within(dialog).getByLabelText('Alasan'), 'Customer batal');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ya, batalkan' }));

    await vi.waitFor(() =>
      expect(writes).toEqual([
        { method: 'POST', path: '/orders/o-1/cancel', body: { reason: 'Customer batal' } },
      ]),
    );
  });

  it('ADMIN tanpa shift hanya bisa membaca dan menyalin', async () => {
    mockDetail({ order: detail() }, adminUser);

    renderApp('/orders/o-1');
    const panel = await detailPanel();

    expect(await within(panel).findByText('Halo Kak Sari, #027')).toBeInTheDocument();
    for (const name of ['Konfirmasi', 'Ubah', 'Batalkan order']) {
      expect(button(panel, name)).toBeNull();
    }
  });

  it('bila admin lain lebih dulu bertindak, pesannya tampil dan order dimuat ulang', async () => {
    const current = { order: detail() };
    mockDetail(current);
    server.use(
      http.post(apiUrl('/orders/o-1/confirm'), () => {
        current.order = detail({ status: 'CANCELLED', cancelReason: 'Dibatalkan admin lain' });
        return apiError(409, 'ORDER_STATUS_INVALID', 'Status order baru saja berubah, muat ulang');
      }),
    );
    renderApp('/orders/o-1');
    const panel = await detailPanel();

    await userEvent.click(await within(panel).findByRole('button', { name: 'Konfirmasi' }));

    expect(
      await screen.findByText('Status order baru saja berubah, muat ulang'),
    ).toBeInTheDocument();
    expect(await within(panel).findByText(/Dibatalkan admin lain/)).toBeInTheDocument();
    expect(button(panel, 'Konfirmasi')).toBeNull();
  });

  it('menyalin teks ke clipboard dan menandainya', async () => {
    mockDetail({ order: detail() });
    const user = userEvent.setup();
    renderApp('/orders/o-1');
    const panel = await detailPanel();

    await user.click(await within(panel).findByRole('button', { name: 'Salin' }));

    expect(await within(panel).findByRole('button', { name: 'Sudah disalin' })).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe('Halo Kak Sari, #027');
  });
});
