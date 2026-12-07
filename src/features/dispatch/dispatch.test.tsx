import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { adminUser, apiError, mockSignedIn, ownerUser } from '@/test/fixtures';
import { detail, detailPanel, mockDetail } from '@/test/order-detail';
import { mockOrders, order } from '@/test/orders';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

const inSeconds = (seconds: number): string => new Date(Date.now() + seconds * 1000).toISOString();
const round = (overrides = {}) => ({
  id: 'r-1',
  attempt: 1,
  closesAt: inSeconds(25),
  interestCount: 2,
  ...overrides,
});

/** Mengembalikan badan permintaan kirim; keadaan order berubah seperti di server. */
function mockDispatch(current: { order: ReturnType<typeof detail> }): unknown[] {
  const bodies: unknown[] = [];
  server.use(
    http.post(apiUrl('/orders/o-1/dispatch'), async ({ request }) => {
      bodies.push(await request.json());
      current.order = detail({ status: 'WAITING_DRIVER', round: round() });
      return HttpResponse.json({ data: current.order });
    }),
  );
  return bodies;
}

async function openDetail(): Promise<HTMLElement> {
  renderApp('/orders/o-1');
  return detailPanel();
}

describe('kirim ke driver', () => {
  it('mengirim dispatch otomatis lalu menampilkan ronde yang berjalan', async () => {
    const current = { order: detail({ status: 'CONFIRMED' }) };
    mockDetail(current);
    const bodies = mockDispatch(current);
    const panel = await openDetail();

    await userEvent.click(await within(panel).findByRole('button', { name: 'Kirim ke driver' }));

    const timer = await within(panel).findByRole('timer', { name: 'Jendela minat' });
    expect(timer).toHaveTextContent(/Sisa 0:2\d/);
    expect(timer).toHaveTextContent('2 peminat');
    expect(bodies).toEqual([{ mode: 'AUTO' }]);
    expect(within(panel).queryByRole('button', { name: /Kirim/ })).toBeNull();
  });

  it('menawarkan kirim ulang setelah tidak ada yang mengambil', async () => {
    const alert = { type: 'NO_DRIVER' as const, minutes: 2, message: 'Belum ada driver' };
    mockDetail({ order: detail({ status: 'WAITING_DRIVER', alert }) });

    const panel = await openDetail();

    expect(
      await within(panel).findByRole('button', { name: 'Kirim ulang ke driver' }),
    ).toBeInTheDocument();
  });

  it('menampilkan alasan server bila gagal dikirim', async () => {
    mockDetail({ order: detail({ status: 'CONFIRMED' }) });
    server.use(
      http.post(apiUrl('/orders/o-1/dispatch'), () =>
        apiError(502, 'BOT_UNAVAILABLE', 'Gagal memposting ke grup order'),
      ),
    );
    const panel = await openDetail();

    await userEvent.click(await within(panel).findByRole('button', { name: 'Kirim ke driver' }));

    expect(await screen.findByText('Gagal memposting ke grup order')).toBeInTheDocument();
  });

  it('tidak tersedia untuk ADMIN di luar shift', async () => {
    mockDetail({ order: detail({ status: 'CONFIRMED' }) }, adminUser);

    const panel = await openDetail();

    expect(within(panel).queryByRole('button', { name: 'Kirim ke driver' })).toBeNull();
  });
});

describe('ronde yang berjalan', () => {
  it('menandai ronde ulang, dan waktu yang habis berarti sedang memilih', async () => {
    const expired = round({ attempt: 2, closesAt: inSeconds(-3), interestCount: 1 });
    mockDetail({ order: detail({ status: 'WAITING_DRIVER', round: expired }) });

    const panel = await openDetail();

    const timer = await within(panel).findByRole('timer', { name: 'Jendela minat' });
    expect(timer).toHaveTextContent('Memilih driver…');
    expect(timer).toHaveTextContent('Ronde ulang');
    expect(timer).toHaveTextContent('1 peminat');
  });

  it('tampil juga di kartu papan order', async () => {
    mockSignedIn(ownerUser);
    mockOrders([order({ status: 'WAITING_DRIVER', round: round() })]);

    renderApp('/');

    const card = await screen.findByRole('article', { name: 'Order #027' });
    expect(within(card).getByRole('timer')).toHaveTextContent('2 peminat');
  });
});

describe('order terjadwal', () => {
  it('menyebut kapan akan dikirim otomatis', async () => {
    mockDetail({
      order: detail({ status: 'CONFIRMED', scheduledAt: '2030-01-05T07:00:00.000Z' }),
    });
    server.use(
      http.get(apiUrl('/settings'), () =>
        HttpResponse.json({
          data: [
            { key: 'app.timezone', value: 'Asia/Jakarta' },
            { key: 'dispatch.scheduledLeadMin', value: 60 },
          ],
        }),
      ),
    );

    const panel = await openDetail();

    expect(
      await within(panel).findByText('Akan dikirim otomatis ke driver 5 Jan pukul 13.00.'),
    ).toBeInTheDocument();
  });
});
