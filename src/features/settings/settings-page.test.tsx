import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { choose } from '@/test/choose';
import { adminUser, mockSignedIn } from '@/test/fixtures';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';
import { mockSettings, SETTINGS } from '@/test/settings';

const region = (name: string): Promise<HTMLElement> => screen.findByRole('region', { name });

async function openTab(tab: string, section: string): Promise<HTMLElement> {
  await userEvent.click(await screen.findByRole('tab', { name: tab }));
  return screen.getByRole('region', { name: section });
}

const dispatch = (): Promise<HTMLElement> => openTab('Dispatch & driver', 'Dispatch');

const click = async (within_: HTMLElement, name: string): Promise<void> =>
  userEvent.click(within(within_).getByRole('button', { name }));

describe('tabel tarif per km', () => {
  it('tidak bisa menyimpan tabel yang belum diubah', async () => {
    mockSettings();
    renderApp('/settings');
    const table = await region('Tarif per km');

    expect(within(table).getByRole('button', { name: 'Simpan tarif' })).toBeDisabled();
  });

  it('menambah km dan mengirim seluruh tabel', async () => {
    const bodies = mockSettings();
    renderApp('/settings');
    const table = await region('Tarif per km');
    expect(within(table).getByLabelText('Km 2')).toHaveValue('10000');

    await click(table, 'Tambah km');
    await userEvent.clear(within(table).getByLabelText('Km 3'));
    await userEvent.type(within(table).getByLabelText('Km 3'), '12500');
    await click(table, 'Simpan tarif');

    await vi.waitFor(() =>
      expect(bodies).toEqual([{ values: { 'tariff.kmFares': [10000, 10000, 12500] } }]),
    );
  });

  it('km baru diawali harga km sebelumnya', async () => {
    mockSettings();
    renderApp('/settings');
    const table = await region('Tarif per km');

    await click(table, 'Tambah km');

    expect(within(table).getByLabelText('Km 3')).toHaveValue('10000');
  });

  it('menolak harga yang bukan angka bulat tanpa mengirimnya', async () => {
    const bodies = mockSettings();
    renderApp('/settings');
    const table = await region('Tarif per km');

    await userEvent.type(within(table).getByLabelText('Km 2'), ',5');
    await click(table, 'Simpan tarif');

    expect(
      await within(table).findByText('Isi angka bulat tanpa titik atau koma'),
    ).toBeInTheDocument();
    expect(bodies).toEqual([]);
  });

  it('menghapus km terakhir, tetapi menyisakan minimal satu', async () => {
    const bodies = mockSettings();
    renderApp('/settings');
    const table = await region('Tarif per km');

    await click(table, 'Hapus km terakhir');
    expect(within(table).getByRole('button', { name: 'Hapus km terakhir' })).toBeDisabled();
    await click(table, 'Simpan tarif');

    await vi.waitFor(() => expect(bodies).toEqual([{ values: { 'tariff.kmFares': [10000] } }]));
  });

  it('menjelaskan penolakan server beserta nomor km-nya', async () => {
    mockSettings();
    server.use(
      http.put(apiUrl('/settings'), () =>
        HttpResponse.json(
          {
            error: {
              code: 'SETTINGS_INCONSISTENT',
              message: 'Pengaturan tidak konsisten',
              details: [{ key: 'tariff.kmFares', message: 'harga km ke-2 lebih murah' }],
            },
          },
          { status: 400 },
        ),
      ),
    );
    renderApp('/settings');
    const table = await region('Tarif per km');
    await userEvent.clear(within(table).getByLabelText('Km 2'));
    await userEvent.type(within(table).getByLabelText('Km 2'), '9000');

    await click(table, 'Simpan tarif');

    expect(await within(table).findByRole('alert')).toHaveTextContent('harga km ke-2 lebih murah');
    expect(within(table).getByLabelText('Km 2')).toHaveValue('9000');
  });
});

describe('pengaturan lain', () => {
  it('hanya mengirim nilai yang berubah, beserta alasannya', async () => {
    const bodies = mockSettings();
    renderApp('/settings');
    const group = await dispatch();
    expect(within(group).getByRole('button', { name: 'Simpan' })).toBeDisabled();

    await userEvent.clear(within(group).getByLabelText('Jendela minat (detik)'));
    await userEvent.type(within(group).getByLabelText('Jendela minat (detik)'), '45');
    await userEvent.type(within(group).getByLabelText('Alasan perubahan (opsional)'), 'Uji coba');
    await click(group, 'Simpan');

    await vi.waitFor(() =>
      expect(bodies).toEqual([{ values: { 'dispatch.windowSec': 45 }, reason: 'Uji coba' }]),
    );
  });

  it('menolak alasan yang terlalu pendek', async () => {
    const bodies = mockSettings();
    renderApp('/settings');
    const group = await dispatch();

    await userEvent.type(within(group).getByLabelText('Jendela minat (detik)'), '0');
    await userEvent.type(within(group).getByLabelText('Alasan perubahan (opsional)'), 'ab');
    await click(group, 'Simpan');

    expect(await within(group).findByText('Alasan minimal 3 karakter')).toBeInTheDocument();
    expect(bodies).toEqual([]);
  });

  it('tidak mengirim apa pun bila angkanya sama saja', async () => {
    const bodies = mockSettings();
    renderApp('/settings');
    const group = await dispatch();

    await userEvent.clear(within(group).getByLabelText('Jendela minat (detik)'));
    await userEvent.type(within(group).getByLabelText('Jendela minat (detik)'), '030');
    await click(group, 'Simpan');

    expect(await screen.findByText('Tidak ada nilai yang berubah')).toBeInTheDocument();
    expect(bodies).toEqual([]);
  });

  it('memuat ulang nilai setelah disimpan', async () => {
    let windowSec = 30;
    mockSettings();
    server.use(
      http.get(apiUrl('/settings'), () =>
        HttpResponse.json({
          data: SETTINGS.map((setting) =>
            setting.key === 'dispatch.windowSec' ? { ...setting, value: windowSec } : setting,
          ),
        }),
      ),
      http.put(apiUrl('/settings'), () => {
        windowSec = 60;
        return HttpResponse.json({ data: [] });
      }),
    );
    renderApp('/settings');
    const group = await dispatch();

    await userEvent.type(within(group).getByLabelText('Jendela minat (detik)'), '0');
    await click(group, 'Simpan');

    await vi.waitFor(() =>
      expect(within(group).getByLabelText('Jendela minat (detik)')).toHaveValue('60'),
    );
    expect(within(group).getByRole('button', { name: 'Simpan' })).toBeDisabled();
  });

  it('memilih zona waktu Indonesia', async () => {
    const bodies = mockSettings();
    renderApp('/settings');
    const group = await openTab('Layanan & aplikasi', 'Aplikasi');

    await choose(within(group).getByLabelText('Zona waktu'), 'WITA (Asia/Makassar)');
    await click(group, 'Simpan');

    await vi.waitFor(() =>
      expect(bodies).toEqual([{ values: { 'app.timezone': 'Asia/Makassar' } }]),
    );
  });
});

describe('susunan halaman', () => {
  it('membuka tarif lebih dulu; bagian lain ada di tabnya', async () => {
    mockSettings();
    renderApp('/settings');
    await region('Tarif per km');
    expect(screen.queryByRole('region', { name: 'Dispatch' })).toBeNull();

    await dispatch();

    expect(screen.queryByRole('region', { name: 'Tarif per km' })).toBeNull();
  });

  it('isian yang belum disimpan tidak hilang saat pindah tab', async () => {
    mockSettings();
    renderApp('/settings');
    const table = await region('Tarif per km');
    await click(table, 'Tambah km');

    await dispatch();
    await userEvent.click(screen.getByRole('tab', { name: 'Tarif' }));

    expect(screen.getByLabelText('Km 3')).toHaveValue('10000');
  });

  it('bisa berpindah tab dengan panah keyboard', async () => {
    mockSettings();
    renderApp('/settings');
    await userEvent.click(await screen.findByRole('tab', { name: 'Tarif' }));

    await userEvent.keyboard('{ArrowLeft}');

    const last = screen.getByRole('tab', { name: 'Layanan & aplikasi' });
    expect(last).toHaveAttribute('aria-selected', 'true');
    expect(last).toHaveFocus();
  });

  it('menjelaskan pengaturan dengan bahasa biasa, bukan nama teknis', async () => {
    mockSettings();
    renderApp('/settings');

    const group = await dispatch();

    expect(group).toHaveTextContent('Lama driver bisa menyatakan minat pada sebuah order.');
    expect(screen.queryByText(/Penjelasan /)).toBeNull();
  });
});

describe('akses', () => {
  it('pengaturan hanya untuk OWNER', async () => {
    mockSignedIn(adminUser);

    renderApp('/settings');

    expect(await screen.findByText('Anda tidak punya akses ke halaman ini.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Pengaturan' })).toBeNull();
  });
});
