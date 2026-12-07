import { within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { detail, detailPanel, mockDetail } from '@/test/order-detail';
import { renderApp } from '@/test/render-app';

const card = async (): Promise<HTMLElement> => {
  const panel = await detailPanel();
  return within(panel).findByRole('region', { name: 'Customer' });
};

describe('customer di detail order', () => {
  it('menyimpan tanda wajib transfer dan catatan (FR-CUS-03)', async () => {
    const writes = mockDetail({ order: detail() });
    renderApp('/orders/o-1');
    const region = await card();

    await userEvent.click(await within(region).findByLabelText('Wajib transfer dulu'));
    await userEvent.type(within(region).getByLabelText('Catatan customer'), 'Pernah batal');
    await userEvent.click(within(region).getByRole('button', { name: 'Simpan customer' }));

    await vi.waitFor(() =>
      expect(writes).toEqual([
        {
          method: 'PATCH',
          path: '/customers/c-sari',
          body: { mustPrepay: true, note: 'Pernah batal' },
        },
      ]),
    );
  });

  it('menampilkan order lain milik customer ini (FR-CUS-04)', async () => {
    mockDetail({ order: detail() });
    renderApp('/orders/o-1');
    const region = await card();

    const past = await within(region).findByRole('link', { name: /#004/ });
    // Tanggal atau jam yang terbaca, bukan potongan kode order.
    expect(past).toHaveTextContent(/\d{2}\.\d{2}/);
    expect(past).not.toHaveTextContent('261207');
    expect(within(region).queryByRole('link', { name: /#027/ })).toBeNull();
  });
});
