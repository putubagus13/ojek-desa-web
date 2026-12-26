import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { detail, detailPanel, mockDetail } from '@/test/order-detail';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

const SEND_LABEL = 'Kirim via WhatsApp';

describe('kirim teks siap salin via WhatsApp', () => {
  it('tombol Kirim via WhatsApp membuka chat customer dengan teks terisi', async () => {
    mockDetail({ order: detail() });
    renderApp('/orders/o-1');
    const panel = await detailPanel();

    const link = await within(panel).findByRole('link', { name: SEND_LABEL });

    expect(link).toHaveAttribute(
      'href',
      'https://wa.me/6281234567890?text=Halo%20Kak%20Sari%2C%20%23027',
    );
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.getAttribute('rel')).toMatch(/noopener/);
    expect(link.getAttribute('rel')).toMatch(/noreferrer/);
  });

  it('tanpa tombol kirim bila nomor customer tidak wajar, Salin tetap ada', async () => {
    mockDetail({
      order: detail({ customer: { id: 'c-sari', name: 'Sari Dewi', phone: '12345' } }),
    });
    renderApp('/orders/o-1');
    const panel = await detailPanel();

    expect(await within(panel).findByRole('button', { name: 'Salin' })).toBeInTheDocument();
    expect(within(panel).queryByRole('link', { name: SEND_LABEL })).toBeNull();
  });

  it('berpindah ke order lain memakai nomor customer order itu', async () => {
    mockDetail({ order: detail() });
    server.use(
      http.get(apiUrl('/orders/o-0'), () =>
        HttpResponse.json({
          data: detail({
            id: 'o-0',
            dailyNumber: 4,
            status: 'COMPLETED',
            customer: { id: 'c-budi', name: 'Budi', phone: '6285711112222' },
          }),
        }),
      ),
      http.get(apiUrl('/orders/o-0/messages'), () =>
        HttpResponse.json({
          data: [{ type: 'THANKS', title: 'Terima kasih', text: 'Terima kasih Kak Budi, #004' }],
        }),
      ),
      http.get(apiUrl('/orders/o-0/events'), () => HttpResponse.json({ data: [] })),
    );
    renderApp('/orders/o-1');
    await detailPanel();

    await userEvent.click(await screen.findByRole('link', { name: /#004/ }));

    await screen.findByRole('heading', { name: 'Order #004' });
    const panel = screen.getByRole('dialog', { name: 'Order #004' });
    const link = await within(panel).findByRole('link', { name: SEND_LABEL });
    expect(link).toHaveAttribute(
      'href',
      'https://wa.me/6285711112222?text=Terima%20kasih%20Kak%20Budi%2C%20%23004',
    );
  });
});
