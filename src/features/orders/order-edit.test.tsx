import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { choose } from '@/test/choose';
import { detail, detailPanel, mockDetail } from '@/test/order-detail';
import { renderApp } from '@/test/render-app';

async function openEdit(): Promise<HTMLElement> {
  const panel = await detailPanel();
  await userEvent.click(await within(panel).findByRole('button', { name: 'Ubah' }));
  const dialog = await screen.findByRole('dialog', { name: 'Ubah order #027' });
  await within(dialog).findByLabelText('Jemput');
  return dialog;
}

const submit = (dialog: HTMLElement) =>
  userEvent.click(within(dialog).getByRole('button', { name: 'Simpan perubahan' }));

describe('ubah order', () => {
  it('isian lama sudah terpilih, dan hanya perubahan yang dikirim', async () => {
    const writes = mockDetail({ order: detail() });
    renderApp('/orders/o-1');
    const dialog = await openEdit();
    expect(within(dialog).getByLabelText('Jemput')).toHaveTextContent('Pasar Desa');
    expect(within(dialog).getByLabelText('Tujuan')).toHaveTextContent('SD Negeri');

    await userEvent.type(within(dialog).getByLabelText('Catatan (opsional)'), 'Pagar hijau');
    await submit(dialog);

    await vi.waitFor(() =>
      expect(writes).toEqual([
        { method: 'PATCH', path: '/orders/o-1', body: { note: 'Pagar hijau' } },
      ]),
    );
  });

  it('mengganti tujuan', async () => {
    const writes = mockDetail({ order: detail() });
    renderApp('/orders/o-1');
    const dialog = await openEdit();

    await choose(within(dialog).getByLabelText('Tujuan'), 'Balai Desa');
    await submit(dialog);

    await vi.waitFor(() =>
      expect(writes[0]?.body).toEqual({
        pickup: { landmarkId: 'l-pasar' },
        drop: { landmarkId: 'l-balai' },
      }),
    );
  });

  it('memperingatkan bahwa order terkonfirmasi perlu dikonfirmasi ulang', async () => {
    mockDetail({ order: detail({ status: 'CONFIRMED' }) });
    renderApp('/orders/o-1');

    const dialog = await openEdit();

    expect(dialog).toHaveTextContent('dikonfirmasi ulang');
  });

  it('tanpa perubahan tidak mengirim apa pun', async () => {
    const writes = mockDetail({ order: detail() });
    renderApp('/orders/o-1');
    const dialog = await openEdit();

    await submit(dialog);

    expect(await screen.findByText('Tidak ada yang berubah')).toBeInTheDocument();
    expect(writes).toEqual([]);
  });
});
