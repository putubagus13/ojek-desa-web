import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { liveDriver, mockLiveDrivers } from '@/test/drivers';
import { adminUser, mockAnonymous, mockSignedIn, ownerUser } from '@/test/fixtures';
import { sockets } from '@/test/fake-socket';
import { detail, mockDetail } from '@/test/order-detail';
import { mockOrders, order } from '@/test/orders';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

async function connected() {
  await vi.waitFor(() => expect(sockets.at(-1)?.connects).toBe(1));
  return sockets.at(-1)!;
}

describe('realtime di dashboard', () => {
  it('papan berubah sendiri saat ada order baru', async () => {
    mockSignedIn(ownerUser);
    mockOrders([]);
    renderApp('/');
    const socket = await connected();
    await screen.findByRole('region', { name: 'Baru' });

    mockOrders([order()]);
    socket.receive('order.created', order());

    expect(await screen.findByRole('article', { name: 'Order #027' })).toBeInTheDocument();
  });

  it('panel driver berubah sendiri, juga untuk koordinator', async () => {
    mockSignedIn({ ...adminUser, role: 'COORDINATOR' });
    mockLiveDrivers([liveDriver()]);
    renderApp('/drivers');
    const socket = await connected();
    await screen.findByRole('cell', { name: 'Siap' });

    mockLiveDrivers([liveDriver({ workStatus: 'BREAK' })]);
    socket.receive('driver.status_changed', { driverId: 'd-wayan', workStatus: 'BREAK' });

    expect(await screen.findByRole('cell', { name: 'Istirahat' })).toBeInTheDocument();
  });

  it('alert muncul sebagai pemberitahuan di halaman mana pun', async () => {
    mockSignedIn(ownerUser);
    server.use(
      http.get(apiUrl('/shifts'), () =>
        HttpResponse.json({ data: [], meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 } }),
      ),
    );
    renderApp('/shifts');
    const socket = await connected();

    socket.receive('alert.raised', { message: 'Driver belum berangkat' });

    expect(await screen.findByText('Driver belum berangkat')).toBeInTheDocument();
  });

  it('memberi tahu saat order dapat driver, dan membukanya tanpa menyambung ulang', async () => {
    mockDetail({ order: detail({ status: 'ASSIGNED' }) });
    mockOrders([order({ status: 'WAITING_DRIVER' })]);
    renderApp('/');
    const socket = await connected();
    await screen.findByRole('article', { name: 'Order #027' });

    socket.receive('dispatch.assigned', { orderId: 'o-1', driverId: 'd-1', decidedBy: 'BOT' });
    expect(await screen.findByText('Order #027 sudah dapat driver')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Buka' }));

    expect(await screen.findByRole('dialog', { name: 'Order #027' })).toBeInTheDocument();
    expect(sockets).toHaveLength(1);
  });

  it('memberi tahu OWNER saat Kunci Dispatch seseorang terblokir (FR-AUTH-08)', async () => {
    mockSignedIn(ownerUser);
    renderApp('/');
    const socket = await connected();

    socket.receive('auth.dispatch_key_locked', { userId: 'u-sari', username: 'sari' });

    expect(await screen.findByText(/Kunci Dispatch sari terblokir/)).toBeInTheDocument();
  });

  it('memberi tahu saat realtime terputus', async () => {
    mockSignedIn(ownerUser);
    renderApp('/');
    const socket = await connected();

    socket.receive('disconnect', 'transport close');
    expect(await screen.findByText('Realtime terputus')).toBeInTheDocument();
    socket.receive('connect');

    await vi.waitFor(() => expect(screen.queryByText('Realtime terputus')).toBeNull());
  });

  it('sambungan ditutup saat keluar', async () => {
    mockSignedIn(ownerUser);
    server.use(http.post(apiUrl('/auth/logout'), () => HttpResponse.json({ data: null })));
    renderApp('/');
    const socket = await connected();

    mockAnonymous();
    await userEvent.click(screen.getByRole('button', { name: 'Keluar' }));

    await vi.waitFor(() => expect(socket.closed).toBe(true));
  });
});
