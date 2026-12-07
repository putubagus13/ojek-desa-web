import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { adminUser } from '@/test/fixtures';
import { customer, fillBasics, mockOrderForm, panel, pick, save, type } from '@/test/order-form';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

describe('customer di form order', () => {
  it('menyarankan customer lama dan mengisi nomor serta namanya', async () => {
    const bodies = mockOrderForm({ customers: [customer] });
    renderApp('/orders/new');
    const form = await panel();

    await type(form, 'Nomor WA', '0812');
    await userEvent.click(
      await within(form).findByRole('button', { name: 'Sari Dewi · 6281234567890' }),
    );

    expect(within(form).getByLabelText('Nomor WA')).toHaveValue('6281234567890');
    expect(within(form).getByLabelText('Nama customer (opsional)')).toHaveValue('Sari Dewi');
    await pick(form, 'Jemput', 'Pasar Desa');
    await pick(form, 'Tujuan', 'SD Negeri');
    await save(form);
    await vi.waitFor(() =>
      expect(bodies[0]).toMatchObject({
        customer: { phone: '6281234567890', name: 'Sari Dewi' },
      }),
    );
  });

  it('memperingatkan customer wajib transfer beserta catatannya', async () => {
    mockOrderForm({ customers: [{ ...customer, mustPrepay: true, note: 'Pernah batal' }] });
    renderApp('/orders/new');
    const form = await panel();

    // Ditulis dengan format lain, tetap nomor yang sama.
    await type(form, 'Nomor WA', '0812-3456-7890');

    expect(await within(form).findByText(/wajib transfer dulu/)).toBeInTheDocument();
    expect(within(form).getByText(/Pernah batal/)).toBeInTheDocument();
  });

  it('memperingatkan belanja di atas batas talangan', async () => {
    mockOrderForm({ talangan: { fee: 2000, limit: 100000 } });
    renderApp('/orders/new');
    const form = await panel();
    await fillBasics(form);
    await pick(form, 'Layanan', 'Titip belanja');

    await type(form, 'Perkiraan belanja (rupiah)', '150000');

    expect(await within(form).findByText(/terkunci sampai transfer diterima/)).toBeInTheDocument();
  });
});

describe('shift', () => {
  it('ADMIN tanpa shift tidak bisa membuat order dan diarahkan memulai shift', async () => {
    mockOrderForm({ user: adminUser });

    renderApp('/');

    expect(await screen.findByRole('link', { name: 'Mulai shift' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Order baru' })).toBeNull();
  });

  it('ADMIN yang bertugas bisa membuat order', async () => {
    mockOrderForm({ user: adminUser });
    server.use(
      http.get(apiUrl('/shifts/current'), () =>
        HttpResponse.json({
          data: {
            id: 's-1',
            userId: adminUser.id,
            adminName: 'Sari',
            startedAt: '2026-12-07T00:00:00.000Z',
            endedAt: null,
            status: 'ACTIVE',
          },
        }),
      ),
    );

    renderApp('/');

    expect(await screen.findByRole('link', { name: 'Order baru' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Mulai shift' })).toBeNull();
  });
});
