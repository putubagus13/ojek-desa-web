import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { useElevationStore } from '@/stores/elevation.store';
import { sockets } from '@/test/fake-socket';
import { adminUser, apiError } from '@/test/fixtures';
import { candidate, fillUnlock, mockManual, openManual } from '@/test/manual-dispatch';
import { detail, detailPanel } from '@/test/order-detail';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';
import { onShift } from '@/test/shifts';

const round = { id: 'r-1', attempt: 1, closesAt: '2030-01-01T00:00:00.000Z', interestCount: 0 };
const driver = { id: 'd-made', name: 'Made', plate: 'DK 2000 CD' };
const TITLE = 'Pilih driver untuk order #027';
const MANUAL = /^(Pilih driver|Ambil alih|Ganti driver|Ubah status)$/;

const unlock = () => useElevationStore.getState().open('tok-lama', new Date(Date.now() + 600_000));

async function chooseWayan(dialog: HTMLElement): Promise<void> {
  await userEvent.click(await within(dialog).findByRole('radio', { name: /Wayan/ }));
}

const submit = (dialog: HTMLElement, name = 'Tetapkan driver') =>
  userEvent.click(within(dialog).getByRole('button', { name }));

describe('tombol aksi manual', () => {
  it.each([
    ['dikonfirmasi', { status: 'CONFIRMED' as const }, ['Pilih driver']],
    ['ronde terbuka', { status: 'WAITING_DRIVER' as const, round }, ['Ambil alih']],
    ['dapat driver', { status: 'ASSIGNED' as const, driver }, ['Ganti driver', 'Ubah status']],
    ['dalam perjalanan', { status: 'ON_TRIP' as const, driver }, ['Ubah status']],
    ['menunggu transfer', { status: 'CONFIRMED' as const, locked: true }, []],
  ])('order %s', async (_label, order, expected) => {
    mockManual({ order });
    renderApp('/orders/o-1');
    const panel = await detailPanel();
    await within(panel)
      .findByRole('button', { name: 'Batalkan order' })
      .catch(() => undefined);

    const shown = within(panel).queryAllByRole('button', { name: MANUAL });

    expect(shown.map((button) => button.textContent)).toEqual(expected);
  });

  it.each([
    ['berizin', true, 1],
    ['tanpa izin', false, 0],
  ])('ADMIN %s saat bertugas', async (_label, canManualDispatch, count) => {
    const user = { ...adminUser, canManualDispatch };
    mockManual({ user });
    server.use(onShift(user.id));
    renderApp('/orders/o-1');
    const panel = await detailPanel();
    await within(panel).findByRole('button', { name: 'Kirim ke driver' });

    expect(within(panel).queryAllByRole('button', { name: 'Pilih driver' })).toHaveLength(count);
  });
});

describe('pilih driver manual (FR-DSP-04)', () => {
  it('membuka kunci dengan PIN lalu menetapkan driver pilihan', async () => {
    const { calls } = mockManual();
    const dialog = await openManual('Pilih driver', TITLE);
    await chooseWayan(dialog);
    expect(dialog).toHaveTextContent('Dusun Kaja (zona jemput)');
    expect(dialog).toHaveTextContent('2 order hari ini · menunggu 12 mnt');
    await fillUnlock(dialog, 'HP bot lambat', '483920');

    await submit(dialog);

    expect(await screen.findByText('Driver ditetapkan')).toBeInTheDocument();
    expect(calls).toEqual([
      { path: '/auth/elevate', body: { pin: '483920' }, token: null },
      {
        path: '/orders/o-1/assign',
        body: { driverId: 'd-wayan', reason: 'HP bot lambat' },
        token: 'tok-1',
      },
    ]);
    await vi.waitFor(() => expect(screen.queryByRole('dialog', { name: TITLE })).toBeNull());
  });

  it('tidak meminta PIN lagi selama kunci masih terbuka', async () => {
    unlock();
    const { calls } = mockManual();
    const dialog = await openManual('Pilih driver', TITLE);
    await chooseWayan(dialog);
    expect(within(dialog).queryByLabelText('PIN Kunci Dispatch')).toBeNull();

    await fillUnlock(dialog, 'Diminta customer');
    await submit(dialog);

    expect(await screen.findByText('Driver ditetapkan')).toBeInTheDocument();
    expect(calls.map((call) => call.token)).toEqual(['tok-lama']);
  });

  it('menunggu driver dipilih dan alasan yang cukup', async () => {
    const { calls } = mockManual();
    const dialog = await openManual('Pilih driver', TITLE);
    await within(dialog).findByRole('radio', { name: /Wayan/ });
    expect(within(dialog).getByRole('button', { name: 'Tetapkan driver' })).toBeDisabled();

    await chooseWayan(dialog);
    await fillUnlock(dialog, 'ok', '483920');
    await submit(dialog);

    expect(await within(dialog).findByText('Alasan minimal 3 karakter')).toBeInTheDocument();
    expect(calls).toEqual([]);
  });

  it('memberi tahu bila tidak ada driver yang siap', async () => {
    mockManual({ candidates: [] });

    const dialog = await openManual('Pilih driver', TITLE);

    expect(await within(dialog).findByText(/Tidak ada driver yang siap/)).toBeInTheDocument();
  });

  it('memuat ulang kandidat bila driver keburu tidak siap', async () => {
    unlock();
    const { state } = mockManual({
      candidates: [candidate(), candidate({ rank: 2, driverId: 'd-made', name: 'Made' })],
    });
    server.use(
      http.post(apiUrl('/orders/o-1/assign'), () => {
        state.candidates = [candidate({ driverId: 'd-made', name: 'Made' })];
        return apiError(409, 'DRIVER_NOT_AVAILABLE', 'Driver ini tidak sedang READY');
      }),
    );
    const dialog = await openManual('Pilih driver', TITLE);
    await chooseWayan(dialog);
    await fillUnlock(dialog, 'Diminta customer');

    await submit(dialog);

    await vi.waitFor(() =>
      expect(within(dialog).queryByRole('radio', { name: /Wayan/ })).toBeNull(),
    );
    expect(within(dialog).getByRole('button', { name: 'Tetapkan driver' })).toBeDisabled();
  });
});

describe('PIN dan token (PRD 7.3)', () => {
  const reject = (status: number, code: string, message: string, details?: object) =>
    HttpResponse.json({ error: { code, message, details } }, { status });

  async function filledDialog(pin?: string): Promise<HTMLElement> {
    const dialog = await openManual('Pilih driver', TITLE);
    await chooseWayan(dialog);
    await fillUnlock(dialog, 'Diminta customer', pin);
    return dialog;
  }

  it('PIN salah: aksi tidak dikirim, isian tetap, PIN dikosongkan', async () => {
    const { calls } = mockManual();
    server.use(
      http.post(apiUrl('/auth/elevate'), () =>
        reject(403, 'DISPATCH_KEY_INVALID', 'Kunci Dispatch salah. Sisa percobaan: 4'),
      ),
    );
    const dialog = await filledDialog('111222');

    await submit(dialog);

    expect(await screen.findByText(/Sisa percobaan: 4/)).toBeInTheDocument();
    expect(within(dialog).getByLabelText('PIN Kunci Dispatch')).toHaveValue('');
    expect(within(dialog).getByLabelText('Alasan')).toHaveValue('Diminta customer');
    expect(calls).toEqual([]);
  });

  it('terblokir: menyebut berapa lama lagi', async () => {
    mockManual();
    server.use(
      http.post(apiUrl('/auth/elevate'), () =>
        reject(429, 'DISPATCH_KEY_LOCKED', 'Kunci Dispatch terkunci', { retryAfterSeconds: 840 }),
      ),
    );
    const dialog = await filledDialog('111222');

    await submit(dialog);

    expect(await within(dialog).findByText('Coba lagi dalam 14 menit.')).toBeInTheDocument();
  });

  it('token kedaluwarsa: minta PIN lagi tanpa menghapus isian', async () => {
    unlock();
    mockManual();
    server.use(
      http.post(apiUrl('/orders/o-1/assign'), () =>
        reject(403, 'ELEVATION_EXPIRED', 'Kunci sudah tertutup'),
      ),
    );
    const dialog = await filledDialog();

    await submit(dialog);

    expect(await within(dialog).findByLabelText('PIN Kunci Dispatch')).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Alasan')).toHaveValue('Diminta customer');
    expect(within(dialog).getByRole('radio', { name: /Wayan/ })).toBeChecked();
    expect(useElevationStore.getState().token).toBeNull();
  });

  it('PIN yang diketik tidak terhapus saat data masih dimuat ulang', async () => {
    unlock();
    const { state } = mockManual();
    let slow = false;
    server.use(
      http.get(apiUrl('/orders/o-1'), async () => {
        if (slow) await delay(400);
        return HttpResponse.json({ data: state.order });
      }),
      http.post(apiUrl('/orders/o-1/assign'), () => {
        slow = true;
        return reject(403, 'ELEVATION_EXPIRED', 'Kunci sudah tertutup');
      }),
    );
    const dialog = await filledDialog();
    await submit(dialog);

    const pin = await within(dialog).findByLabelText('PIN Kunci Dispatch');
    await userEvent.type(pin, '483920');
    await vi.waitFor(() =>
      expect(within(dialog).getByRole('button', { name: 'Tetapkan driver' })).toBeEnabled(),
    );

    expect(pin).toHaveValue('483920');
  });

  it('belum punya PIN: diarahkan untuk mengaturnya dulu', async () => {
    mockManual({ keySet: false });

    const dialog = await openManual('Pilih driver', TITLE);
    await chooseWayan(dialog);

    expect(await within(dialog).findByText(/Atur PIN lewat tombol/)).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Tetapkan driver' })).toBeDisabled();
  });
});

describe('aksi manual lain', () => {
  it('ambil alih ronde yang berjalan (FR-DSP-05)', async () => {
    unlock();
    const { calls } = mockManual({ order: { status: 'WAITING_DRIVER', round } });
    const dialog = await openManual('Ambil alih', 'Ambil alih order #027');
    await chooseWayan(dialog);
    await fillUnlock(dialog, 'Customer terburu-buru');

    await submit(dialog);

    expect(await screen.findByText('Driver ditetapkan')).toBeInTheDocument();
    expect(calls[0]?.path).toBe('/orders/o-1/take-over');
  });

  it('dialog tetap terbuka bila ronde habis saat sedang diisi', async () => {
    unlock();
    const { state, calls } = mockManual({ order: { status: 'WAITING_DRIVER', round } });
    const dialog = await openManual('Ambil alih', 'Ambil alih order #027');
    await chooseWayan(dialog);
    await fillUnlock(dialog, 'Customer terburu-buru');

    state.order = detail({ status: 'WAITING_DRIVER' });
    sockets.at(-1)!.receive('order.updated', {});
    await screen.findByRole('dialog', { name: TITLE });
    expect(within(dialog).getByLabelText('Alasan')).toHaveValue('Customer terburu-buru');
    await submit(dialog);

    expect(await screen.findByText('Driver ditetapkan')).toBeInTheDocument();
    expect(calls[0]?.path).toBe('/orders/o-1/assign');
  });

  it('ganti driver (FR-DSP-06)', async () => {
    unlock();
    const { calls } = mockManual({ order: { status: 'ASSIGNED', driver } });
    const dialog = await openManual('Ganti driver', 'Ganti driver order #027');
    await chooseWayan(dialog);
    await fillUnlock(dialog, 'Ban driver bocor');

    await submit(dialog, 'Ganti driver');

    expect(await screen.findByText('Driver diganti')).toBeInTheDocument();
    expect(calls[0]?.path).toBe('/orders/o-1/reassign');
  });

  it('ubah status atas nama driver, satu langkah (FR-DSP-07)', async () => {
    unlock();
    const { calls } = mockManual({ order: { status: 'HEADING_PICKUP', driver } });
    const dialog = await openManual('Ubah status', 'Ubah status order #027');
    await fillUnlock(dialog, 'HP driver mati');

    await submit(dialog, 'Tandai Dalam perjalanan');

    expect(await screen.findByText('Status diubah')).toBeInTheDocument();
    expect(calls).toEqual([
      {
        path: '/orders/o-1/status',
        body: { status: 'ON_TRIP', reason: 'HP driver mati' },
        token: 'tok-lama',
      },
    ]);
  });
});
