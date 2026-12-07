import { screen, within } from '@testing-library/react';
import { driver, mockDriver } from '@/test/drivers';
import { mockSignedIn, ownerUser } from '@/test/fixtures';
import { order, pageOf } from '@/test/orders';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';
import { http } from 'msw';

function openProfile(orders = [order({ status: 'COMPLETED' })]): URL[] {
  const requests: URL[] = [];
  mockSignedIn(ownerUser);
  mockDriver(() => driver());
  server.use(
    http.get(apiUrl('/orders'), ({ request }) => {
      requests.push(new URL(request.url));
      return pageOf(orders);
    }),
  );
  renderApp('/drivers/d-wayan');
  return requests;
}

describe('riwayat order driver', () => {
  it('memuat order driver ini dan menautkannya ke detail', async () => {
    const requests = openProfile();

    const history = await screen.findByRole('region', { name: 'Riwayat order' });
    const link = await within(history).findByRole('link', { name: '#027' });

    expect(link).toHaveAttribute('href', '/orders/o-1');
    expect(history).toHaveTextContent('Pasar Desa → SD Negeri');
    expect(history).toHaveTextContent('Rp17.500');
    expect(history).toHaveTextContent('Selesai');
    expect(requests[0]?.searchParams.get('driverId')).toBe('d-wayan');
  });

  it('menjelaskan bila belum ada order', async () => {
    openProfile([]);

    expect(await screen.findByText('Belum ada order.')).toBeInTheDocument();
  });
});
