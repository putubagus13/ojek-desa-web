import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { apiError } from '@/test/fixtures';
import { fillBasics, mockOrderForm, panel, pick, save, type } from '@/test/order-form';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

describe('form order cepat', () => {
  it('dibuka dari papan order', async () => {
    mockOrderForm();
    renderApp('/');

    await userEvent.click(await screen.findByRole('link', { name: 'Order baru' }));

    expect(within(await panel()).getByLabelText('Nomor WA')).toBeInTheDocument();
  });

  it('membuat order antar patokan lalu menampilkan teks konfirmasi untuk disalin', async () => {
    const bodies = mockOrderForm();
    renderApp('/orders/new');
    const form = await panel();

    await fillBasics(form);
    await type(form, 'Nama customer (opsional)', 'Sari');
    await type(form, 'Catatan (opsional)', 'Dekat warung');
    await save(form);

    expect(await screen.findByText('Halo Kak Sari, #028')).toBeInTheDocument();
    // Dua patokan: jarak dari tabel, `distanceMeters` dilarang API.
    expect(bodies).toEqual([
      {
        service: 'OJEK',
        customer: { phone: '081234567890', name: 'Sari' },
        pickup: { landmarkId: 'l-pasar' },
        drop: { landmarkId: 'l-sd' },
        note: 'Dekat warung',
      },
    ]);
  });

  it('titik bebas meminta alamat, zona jemput, dan jarak', async () => {
    const bodies = mockOrderForm();
    renderApp('/orders/new');
    const form = await panel();
    await type(form, 'Nomor WA', '081234567890');
    await pick(form, 'Jemput', 'Titik bebas');
    await pick(form, 'Tujuan', 'SD Negeri');
    await save(form);
    expect(await within(form).findByText('Alamat jemput wajib diisi')).toBeInTheDocument();
    expect(within(form).getByText('Zona jemput wajib dipilih')).toBeInTheDocument();
    expect(within(form).getByText('Isi jarak dalam km, mis. 4,8')).toBeInTheDocument();

    await type(form, 'Alamat jemput', 'Rumah Pak RT');
    await pick(form, 'Zona jemput', 'A · Dusun Kaja');
    await type(form, 'Jarak (km)', '3,5');
    await save(form);

    await vi.waitFor(() =>
      expect(bodies).toEqual([
        {
          service: 'OJEK',
          customer: { phone: '081234567890' },
          pickup: { text: 'Rumah Pak RT', zoneId: 'z-a' },
          drop: { landmarkId: 'l-sd' },
          distanceMeters: 3500,
        },
      ]),
    );
  });

  it('menolak nomor yang tidak sah dan rute yang belum dipilih', async () => {
    const bodies = mockOrderForm();
    renderApp('/orders/new');
    const form = await panel();

    await type(form, 'Nomor WA', '123');
    await save(form);

    expect(await within(form).findByText('Nomor WA tidak sah')).toBeInTheDocument();
    expect(within(form).getByText('Pilih patokan jemput')).toBeInTheDocument();
    expect(within(form).getByText('Pilih patokan tujuan')).toBeInTheDocument();
    expect(bodies).toEqual([]);
  });

  it('perkiraan belanja hanya ikut pada titip belanja', async () => {
    const bodies = mockOrderForm();
    renderApp('/orders/new');
    const form = await panel();
    await fillBasics(form);
    await pick(form, 'Layanan', 'Titip belanja');
    await type(form, 'Perkiraan belanja (rupiah)', '50000');
    await pick(form, 'Layanan', 'Ojek');
    expect(within(form).queryByLabelText('Perkiraan belanja (rupiah)')).toBeNull();

    await save(form);
    await vi.waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).not.toHaveProperty('estPurchase');
  });

  it('menghitung tarif begitu rute dipilih', async () => {
    mockOrderForm();
    renderApp('/orders/new');
    const form = await panel();

    await fillBasics(form);

    const result = await within(form).findByRole('status', { name: 'Perkiraan tarif' });
    expect(result).toHaveTextContent('Rp17.500');
    expect(result).toHaveTextContent('5,2 km');
  });

  it('menampilkan alasan bila tarif tidak bisa dihitung', async () => {
    mockOrderForm();
    server.use(
      http.post(apiUrl('/tariff/quote'), () =>
        apiError(404, 'DISTANCE_NOT_FOUND', 'Jarak antar patokan belum dihitung'),
      ),
    );
    renderApp('/orders/new');
    const form = await panel();

    await fillBasics(form);

    expect(await within(form).findByText('Jarak antar patokan belum dihitung')).toBeInTheDocument();
  });

  it('jadwal jemput dikirim menurut zona waktu aplikasi', async () => {
    const bodies = mockOrderForm();
    renderApp('/orders/new');
    const form = await panel();
    await fillBasics(form);

    await type(form, 'Jadwal jemput (kosongkan bila sekarang)', '2026-12-09T14:30');
    await save(form);

    await vi.waitFor(() =>
      expect(bodies[0]).toMatchObject({ scheduledAt: '2026-12-09T07:30:00.000Z' }),
    );
  });

  it('panel tetap terbuka dengan isiannya bila server menolak', async () => {
    mockOrderForm();
    server.use(
      http.post(apiUrl('/orders'), () =>
        apiError(400, 'SCHEDULE_INVALID', 'Waktu jemput terjadwal harus di masa depan'),
      ),
    );
    renderApp('/orders/new');
    const form = await panel();
    await fillBasics(form);

    await save(form);

    expect(
      await screen.findByText('Waktu jemput terjadwal harus di masa depan'),
    ).toBeInTheDocument();
    expect(within(form).getByLabelText('Nomor WA')).toHaveValue('081234567890');
  });
});
