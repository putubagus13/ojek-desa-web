import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { components } from '@/lib/api/schema';
import { adminUser, apiError, mockSignedIn, ownerUser, type User } from '@/test/fixtures';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

type Shift = components['schemas']['ShiftListResponseDto']['data'][number];

const running = (userId: string, adminName: string): Shift => ({
  id: 's-jalan',
  userId,
  adminName,
  startedAt: '2026-12-07T01:00:00.000Z',
  endedAt: null,
  lateMinutes: 0,
  handoverNote: null,
  handoverReadAt: null,
  summary: null,
});

const finished: Shift = {
  ...running('u-budi', 'Budi'),
  id: 's-budi',
  endedAt: '2026-12-07T00:30:00.000Z',
  handoverNote: 'Driver Andi sedang istirahat',
  summary: { durationMinutes: 240 },
};

/** Keadaan shift di server palsu; test mengubahnya untuk meniru hasil sebuah aksi. */
function mockShifts(user: User, state: { current: Shift | null; history: Shift[] }) {
  mockSignedIn(user);
  server.use(
    http.get(apiUrl('/settings'), () =>
      HttpResponse.json({ data: [{ key: 'app.timezone', value: 'Asia/Jakarta' }] }),
    ),
    http.get(apiUrl('/shifts/current'), () => HttpResponse.json({ data: state.current })),
    http.get(apiUrl('/shifts'), () =>
      HttpResponse.json({
        data: state.history,
        meta: { page: 1, pageSize: 20, total: state.history.length, totalPages: 1 },
      }),
    ),
  );
  return state;
}

const click = async (name: string): Promise<void> =>
  userEvent.click(await screen.findByRole('button', { name }));

describe('halaman shift untuk ADMIN', () => {
  it('memulai shift lalu menampilkannya sebagai aktif', async () => {
    const state = mockShifts(adminUser, { current: null, history: [] });
    server.use(
      http.post(apiUrl('/shifts/start'), () => {
        state.current = running(adminUser.id, 'Sari');
        return HttpResponse.json({ data: { ...state.current, pendingHandover: null } });
      }),
    );
    renderApp('/shifts');

    await click('Mulai shift');

    expect(await screen.findByRole('button', { name: 'Akhiri shift' })).toBeInTheDocument();
  });

  it('memberi tahu siapa yang sedang bertugas bila ditolak', async () => {
    mockShifts(adminUser, { current: null, history: [] });
    server.use(
      http.post(apiUrl('/shifts/start'), () =>
        apiError(409, 'SHIFT_ALREADY_ACTIVE', 'Shift sedang dipegang Budi.'),
      ),
    );
    renderApp('/shifts');

    await click('Mulai shift');

    expect(await screen.findByText('Shift sedang dipegang Budi.')).toBeInTheDocument();
  });

  it('tidak menawarkan mulai shift saat orang lain bertugas', async () => {
    mockShifts(adminUser, { current: running('u-budi', 'Budi'), history: [] });

    renderApp('/shifts');

    expect(await screen.findByText(/Tunggu sampai shift Budi berakhir/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mulai shift' })).not.toBeInTheDocument();
  });

  it('akhiri shift wajib mengisi catatan serah terima', async () => {
    const bodies: unknown[] = [];
    const state = mockShifts(adminUser, { current: running(adminUser.id, 'Sari'), history: [] });
    server.use(
      http.post(apiUrl('/shifts/end'), async ({ request }) => {
        bodies.push(await request.json());
        state.current = null;
        return HttpResponse.json({ data: finished });
      }),
    );
    renderApp('/shifts');
    await click('Akhiri shift');
    const dialog = await screen.findByRole('dialog');

    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan dan akhiri' }));
    expect(await within(dialog).findByText('Catatan serah terima wajib diisi')).toBeInTheDocument();
    expect(bodies).toEqual([]);

    await userEvent.type(within(dialog).getByLabelText('Catatan serah terima'), 'Aman');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan dan akhiri' }));

    expect(await screen.findByRole('button', { name: 'Mulai shift' })).toBeInTheDocument();
    expect(bodies).toEqual([{ handoverNote: 'Aman' }]);
  });

  it('catatan admin sebelumnya tetap tampil setelah muat ulang sampai ditandai dibaca', async () => {
    const state = mockShifts(adminUser, {
      current: running(adminUser.id, 'Sari'),
      history: [finished],
    });
    server.use(
      http.post(apiUrl('/shifts/s-budi/handover/read'), () => {
        state.history = [{ ...finished, handoverReadAt: '2026-12-07T01:05:00.000Z' }];
        return HttpResponse.json({ data: state.history[0] });
      }),
    );
    renderApp('/shifts');
    const note = await screen.findByRole('region', { name: 'Catatan serah terima dari Budi' });
    expect(note).toHaveTextContent('Driver Andi sedang istirahat');

    await click('Sudah dibaca');

    await vi.waitFor(() =>
      expect(screen.queryByRole('region', { name: /Catatan serah terima/ })).toBeNull(),
    );
  });

  it('tidak meminta menandai catatan sebelum shift dimulai', async () => {
    mockShifts(adminUser, { current: null, history: [finished] });

    renderApp('/shifts');

    // Menunggu riwayat tampil, supaya ketiadaan kartu bukan karena data belum datang.
    await screen.findByRole('cell', { name: 'Budi' });
    expect(screen.queryByRole('region', { name: /Catatan serah terima/ })).toBeNull();
  });

  it('riwayat memakai zona waktu dari pengaturan', async () => {
    mockShifts(adminUser, { current: null, history: [finished] });

    renderApp('/shifts');

    const row = (await screen.findByRole('cell', { name: 'Budi' })).closest('tr');
    // 01.00 UTC = 08.00 WIB.
    expect(row).toHaveTextContent('08.00');
    expect(row).toHaveTextContent('4 j');
  });
});

describe('halaman shift untuk OWNER', () => {
  it('menutup paksa shift dengan alasan', async () => {
    const bodies: unknown[] = [];
    const state = mockShifts(ownerUser, { current: running('u-budi', 'Budi'), history: [] });
    server.use(
      http.post(apiUrl('/shifts/s-jalan/force-end'), async ({ request }) => {
        bodies.push(await request.json());
        state.current = null;
        return HttpResponse.json({ data: finished });
      }),
    );
    renderApp('/shifts');
    await click('Tutup paksa');
    const dialog = await screen.findByRole('dialog');

    await userEvent.type(within(dialog).getByLabelText('Alasan'), 'Lupa ditutup');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Tutup shift' }));

    expect(await screen.findByText('Tidak ada admin yang sedang bertugas.')).toBeInTheDocument();
    // Catatan serah terima kosong tidak ikut dikirim: backend menolak string kosong.
    expect(bodies).toEqual([{ reason: 'Lupa ditutup' }]);
    expect(screen.queryByRole('button', { name: 'Mulai shift' })).not.toBeInTheDocument();
  });
});
