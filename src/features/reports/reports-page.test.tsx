import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { adminUser, apiError, mockSignedIn, ownerUser } from '@/test/fixtures';
import { renderApp } from '@/test/render-app';
import { mockReports } from '@/test/reports';
import { apiUrl, server } from '@/test/server';

const NOW = new Date('2026-12-07T05:00:00.000Z');

beforeEach(() => vi.useFakeTimers({ toFake: ['Date'], now: NOW }));
afterEach(() => vi.useRealTimers());

async function open(tab?: string): Promise<string[]> {
  const queries = mockReports();
  renderApp('/reports');
  await screen.findByRole('tab', { name: 'Harian' });
  if (tab) await userEvent.click(screen.getByRole('tab', { name: tab }));
  return queries;
}

const rowsOf = (table: HTMLElement): (string | null)[] =>
  within(table)
    .getAllByRole('row')
    .map((row) => row.textContent);

describe('akses laporan', () => {
  it.each([ownerUser, adminUser])('$role punya menu Laporan', async (user) => {
    mockSignedIn(user);

    await open();

    expect(screen.getByRole('link', { name: 'Laporan' })).toBeInTheDocument();
  });

  it('COORDINATOR ditolak', async () => {
    mockSignedIn({ ...adminUser, role: 'COORDINATOR' });

    renderApp('/reports');

    expect(await screen.findByText('Anda tidak punya akses ke halaman ini.')).toBeInTheDocument();
  });
});

describe('laporan harian (FR-RPT-01)', () => {
  it('hari ini: angka utama dan sebaran per status, layanan, zona, dan jam', async () => {
    mockSignedIn(ownerUser);

    const queries = await open();

    const totals = await screen.findByRole('list', { name: 'Ringkasan' });
    expect(totals).toHaveTextContent('Order12');
    expect(totals).toHaveTextContent('Selesai9');
    expect(totals).toHaveTextContent('Batal2');
    expect(totals).toHaveTextContent('Tarif order selesaiRp135.000');
    expect(queries).toContain('daily?date=2026-12-07');
    expect(rowsOf(screen.getByRole('table', { name: 'Per layanan' }))).toEqual([
      'Ojek8',
      'Antar barang3',
      'Titip belanja1',
      'Pesan makan0',
      'Antar sekolah0',
    ]);
    expect(rowsOf(screen.getByRole('table', { name: 'Per zona jemput' }))).toEqual([
      'A · Dusun Kaja12',
    ]);
    expect(screen.getByRole('table', { name: 'Per status' })).toHaveTextContent('Dapat driver1');
    expect(screen.getByRole('table', { name: 'Order per jam' })).toHaveTextContent('07.005');
  });

  it('hanya laporan yang sedang dibuka yang diminta', async () => {
    mockSignedIn(ownerUser);

    const queries = await open();

    await screen.findByRole('list', { name: 'Ringkasan' });
    expect(queries).toEqual(['daily?date=2026-12-07']);
  });

  it('memuat tanggal lain yang dipilih', async () => {
    mockSignedIn(ownerUser);
    const queries = await open();

    fireEvent.change(await screen.findByLabelText('Tanggal'), {
      target: { value: '2026-12-01' },
    });

    await vi.waitFor(() => expect(queries).toContain('daily?date=2026-12-01'));
  });

  it('menampilkan alasan bila gagal dimuat', async () => {
    mockSignedIn(ownerUser);
    mockReports();
    server.use(
      http.get(apiUrl('/reports/daily'), () => apiError(500, 'INTERNAL_ERROR', 'Server sibuk')),
    );

    renderApp('/reports');

    expect(await screen.findByText('Server sibuk', {}, { timeout: 10_000 })).toBeInTheDocument();
  });
});

describe('zona waktu laporan', () => {
  it('menampilkan alasan, bukan memuat terus, bila pengaturan gagal dibaca', async () => {
    mockSignedIn(ownerUser);
    mockReports();
    server.use(
      http.get(apiUrl('/settings'), () => apiError(500, 'INTERNAL_ERROR', 'Pengaturan gagal')),
    );

    renderApp('/reports');

    expect(
      await screen.findByText('Pengaturan gagal', {}, { timeout: 10_000 }),
    ).toBeInTheDocument();
  });
});

describe('laporan driver dan shift (FR-RPT-02, 03)', () => {
  it('driver: tujuh hari terakhir', async () => {
    mockSignedIn(ownerUser);

    const queries = await open('Driver');

    const row = (await screen.findByRole('cell', { name: /Wayan/ })).closest('tr')!;
    expect(row).toHaveTextContent('4,5 (2)');
    expect(row).toHaveTextContent('1 mnt 5 dtk');
    expect(queries).toContain('drivers?from=2026-12-01&to=2026-12-07');
  });

  it('rentang yang terbalik dijelaskan dan tidak dikirim', async () => {
    mockSignedIn(ownerUser);
    const queries = await open('Driver');
    await screen.findByRole('cell', { name: /Wayan/ });
    const before = queries.length;

    fireEvent.change(screen.getByLabelText('Dari'), { target: { value: '2026-12-09' } });

    expect(
      await screen.findByText('Tanggal awal tidak boleh setelah tanggal akhir'),
    ).toBeInTheDocument();
    expect(queries).toHaveLength(before);
  });

  it('rentang yang dipilih di Driver dipakai juga di Shift admin', async () => {
    mockSignedIn(ownerUser);
    const queries = await open('Driver');
    fireEvent.change(screen.getByLabelText('Dari'), { target: { value: '2026-12-03' } });

    await userEvent.click(screen.getByRole('tab', { name: 'Shift admin' }));

    await vi.waitFor(() => expect(queries).toContain('shifts?from=2026-12-03&to=2026-12-07'));
  });

  it('shift: order dibuat dan konfirmasi lambat menurut batas pengaturan', async () => {
    mockSignedIn(ownerUser);

    await open('Shift admin');

    const row = (await screen.findByRole('cell', { name: /Sari/ })).closest('tr')!;
    expect(row).toHaveTextContent('11');
    expect(row).toHaveTextContent('3');
    expect(row).toHaveTextContent('—');
    expect(screen.getByText(/lebih dari 5 menit/)).toBeInTheDocument();
    // Di HP dua kolom disembunyikan; isinya dirangkum di bawah nama.
    expect(row).toHaveTextContent('Dikonfirmasi 10 · rata-rata —');
  });
});
