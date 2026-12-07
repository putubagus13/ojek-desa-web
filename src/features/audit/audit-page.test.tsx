import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { auditEntry, mockAudit } from '@/test/audit';
import { choose } from '@/test/choose';
import { adminUser, mockSignedIn, ownerUser } from '@/test/fixtures';
import { renderApp } from '@/test/render-app';

async function open(...mock: Parameters<typeof mockAudit>) {
  mockSignedIn(ownerUser);
  const requests = mockAudit(...mock);
  renderApp('/audit');
  await screen.findByRole('table');
  return requests;
}

const rowOf = async (text: string | RegExp) => (await screen.findByText(text)).closest('tr')!;

describe('audit log (FR-AUD-01)', () => {
  it('hanya OWNER', async () => {
    mockSignedIn(adminUser);

    renderApp('/audit');

    expect(await screen.findByText('Anda tidak punya akses ke halaman ini.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Audit log' })).toBeNull();
  });

  it('siapa, apa, kapan, alasan, dan tanda Kunci Dispatch', async () => {
    await open();

    const row = await rowOf('Ganti driver');

    await vi.waitFor(() => expect(row).toHaveTextContent(adminUser.name));
    expect(row).toHaveTextContent('08.30');
    expect(row).toHaveTextContent('Ban bocor');
    expect(row).toHaveTextContent('Kunci Dispatch');
    expect(screen.getByRole('link', { name: 'Audit log' })).toBeInTheDocument();
  });

  it('rincian memuat data yang dikirim dan alamat IP', async () => {
    await open();

    const row = await rowOf('Ganti driver');

    expect(row).toHaveTextContent('"driverId": "d-2"');
    expect(row).toHaveTextContent('IP 10.0.0.7');
  });

  it('aksi tanpa akun, misalnya login gagal, ditandai', async () => {
    await open([auditEntry({ userId: null, action: 'auth.login_failed', elevated: false })]);

    const row = await rowOf('Gagal masuk');

    expect(row).toHaveTextContent('Tanpa akun');
    expect(row).not.toHaveTextContent('Kunci Dispatch');
  });

  it('menyaring menurut akun dan jenis data', async () => {
    const requests = await open();

    await choose(screen.getByRole('combobox', { name: 'Akun' }), adminUser.name);
    await choose(screen.getByRole('combobox', { name: 'Jenis data' }), 'Order');

    await vi.waitFor(() => expect(requests.at(-1)?.get('entity')).toBe('Order'));
    expect(requests.at(-1)?.get('userId')).toBe(adminUser.id);
  });

  it('saringan baru kembali ke halaman pertama', async () => {
    const requests = await open([auditEntry()], 3);
    await userEvent.click(screen.getByRole('button', { name: 'Berikutnya' }));
    await vi.waitFor(() => expect(requests.at(-1)?.get('page')).toBe('2'));

    fireEvent.change(screen.getByLabelText('Dari'), { target: { value: '2026-12-01' } });

    await vi.waitFor(() => expect(requests.at(-1)?.get('from')).not.toBeNull());
    expect(requests.at(-1)?.get('page')).toBe('1');
  });

  it('rentang terbalik dijelaskan dan tidak dikirim', async () => {
    const requests = await open();
    fireEvent.change(screen.getByLabelText('Sampai'), { target: { value: '2026-12-01' } });
    await vi.waitFor(() => expect(requests.at(-1)?.get('to')).not.toBeNull());
    const before = requests.length;

    fireEvent.change(screen.getByLabelText('Dari'), { target: { value: '2026-12-05' } });

    expect(
      await screen.findByText('Tanggal awal tidak boleh setelah tanggal akhir'),
    ).toBeInTheDocument();
    expect(requests).toHaveLength(before);
  });
});
