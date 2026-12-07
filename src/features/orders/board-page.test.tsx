import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { apiError, mockSignedIn, ownerUser } from '@/test/fixtures';
import { isFinishedRequest, minutesAgo, mockOrders, order, pageOf } from '@/test/orders';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';
import { todayIn } from './order.rules';

const column = (name: string): Promise<HTMLElement> => screen.findByRole('region', { name });

const card = async (code: string): Promise<HTMLElement> =>
  screen.findByRole('article', { name: `Order ${code}` });

describe('papan order', () => {
  it('menampilkan kartu di kolom statusnya dengan rute, tarif, driver, dan lama menunggu', async () => {
    mockSignedIn(ownerUser);
    mockOrders([
      order({
        status: 'ASSIGNED',
        statusChangedAt: minutesAgo(7),
        driver: { id: 'd-1', name: 'Budi', plate: 'BE 1234 AB' },
      }),
    ]);

    renderApp('/');

    const item = await within(await column('Dapat driver')).findByRole('article', {
      name: 'Order #027',
    });
    expect(item).toHaveTextContent('Ojek');
    expect(item).toHaveTextContent('Sari Dewi');
    expect(item).toHaveTextContent('Pasar Desa → SD Negeri');
    expect(item).toHaveTextContent('Rp17.500');
    expect(item).toHaveTextContent('Budi · BE 1234 AB');
    expect(item).toHaveTextContent('7 mnt');
  });

  it('menandai bahaya, menunggu transfer, luar zona, dan jadwal', async () => {
    mockSignedIn(ownerUser);
    mockOrders([
      order({
        alert: { type: 'NOT_HEADING', minutes: 9, message: 'Driver belum berangkat' },
        locked: true,
        prepayRequired: true,
        isOutOfZone: true,
        scheduledAt: '2026-12-09T07:30:00.000Z',
      }),
    ]);

    renderApp('/');

    const item = await card('#027');
    expect(within(item).getByRole('alert')).toHaveTextContent('Driver belum berangkat');
    expect(item).toHaveTextContent('Menunggu transfer');
    expect(item).toHaveTextContent('Luar zona');
    // Jam jemput menurut zona waktu aplikasi (WIB).
    expect(item).toHaveTextContent('14.30');
  });

  it('memakai nomor bila customer belum punya nama', async () => {
    mockSignedIn(ownerUser);
    mockOrders([order({ customer: { id: 'c', name: null, phone: '6281234567890' } })]);

    renderApp('/');

    expect(await card('#027')).toHaveTextContent('6281234567890');
  });

  it('memuat semua order aktif, dan yang selesai atau batal hanya order hari ini', async () => {
    mockSignedIn(ownerUser);
    const requests = mockOrders([order({ id: 'o-2', dailyNumber: 3, status: 'COMPLETED' })]);

    renderApp('/');

    await within(await column('Selesai & batal')).findByRole('article', { name: 'Order #003' });
    const active = requests.find((url) => !isFinishedRequest(url));
    const finished = requests.find(isFinishedRequest);
    expect(active?.searchParams.get('status')).toBe(
      'NEW,CONFIRMED,WAITING_DRIVER,ASSIGNED,HEADING_PICKUP,ON_TRIP',
    );
    expect(active?.searchParams.has('date')).toBe(false);
    expect(finished?.searchParams.get('date')).toBe(todayIn('Asia/Jakarta', new Date()));
  });

  it('memberi tahu bila tidak semua order muat', async () => {
    mockSignedIn(ownerUser);
    server.use(http.get(apiUrl('/orders'), () => pageOf([order()], 250)));

    renderApp('/');

    expect(await screen.findByText(/Tidak semua order ditampilkan/)).toBeInTheDocument();
  });

  it('gagal memuat bisa dicoba lagi', async () => {
    mockSignedIn(ownerUser);
    server.use(http.get(apiUrl('/orders'), () => apiError(400, 'BAD_REQUEST', 'Order gagal')));
    renderApp('/');
    expect(await screen.findByText('Order gagal')).toBeInTheDocument();

    mockOrders([order()]);
    await userEvent.click(screen.getByRole('button', { name: 'Coba lagi' }));

    expect(await card('#027')).toBeInTheDocument();
  });
});
