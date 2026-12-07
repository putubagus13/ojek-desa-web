import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { adminUser } from '@/test/fixtures';
import { detail, detailPanel, mockDetail } from '@/test/order-detail';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

async function ratingSection(): Promise<HTMLElement> {
  renderApp('/orders/o-1');
  const panel = await detailPanel();
  return within(panel).findByRole('region', { name: 'Rating customer' });
}

describe('rating customer (FR-ORD-08)', () => {
  it('menyimpan bintang yang diklik pada order selesai', async () => {
    const current = { order: detail({ status: 'COMPLETED' }) };
    mockDetail(current);
    const bodies: unknown[] = [];
    server.use(
      http.post(apiUrl('/orders/o-1/rating'), async ({ request }) => {
        bodies.push(await request.json());
        current.order = detail({ status: 'COMPLETED', rating: 4 });
        return HttpResponse.json({ data: current.order });
      }),
    );
    const section = await ratingSection();
    expect(section).toHaveTextContent('Belum dinilai');

    await userEvent.click(await within(section).findByRole('button', { name: '4 bintang' }));

    expect(await within(section).findByText('4 dari 5')).toBeInTheDocument();
    expect(within(section).getByRole('button', { name: '4 bintang' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(bodies).toEqual([{ rating: 4 }]);
  });

  it('hanya bisa dibaca oleh ADMIN di luar shift', async () => {
    mockDetail({ order: detail({ status: 'COMPLETED', rating: 5 }) }, adminUser);

    const section = await ratingSection();

    expect(section).toHaveTextContent('5 dari 5');
    expect(within(section).queryByRole('button')).toBeNull();
  });

  it('tidak ditawarkan sebelum order selesai', async () => {
    mockDetail({ order: detail({ status: 'ON_TRIP' }) });
    renderApp('/orders/o-1');
    await detailPanel();

    expect(screen.queryByRole('region', { name: 'Rating customer' })).toBeNull();
  });
});
