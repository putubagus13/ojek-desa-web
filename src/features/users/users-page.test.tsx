import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { components } from '@/lib/api/schema';
import { apiError, mockSignedIn, ownerUser } from '@/test/fixtures';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

type Account = components['schemas']['UserListResponseDto']['data'][number];

const account = (overrides: Partial<Account>): Account => ({
  id: 'u-sari',
  username: 'sari',
  name: 'Sari',
  role: 'ADMIN',
  canManualDispatch: false,
  isActive: true,
  createdAt: '2026-12-07T01:00:00.000Z',
  ...overrides,
});

const ownerAccount = account({
  id: 'u-owner',
  username: 'owner',
  name: 'Pak Owner',
  role: 'OWNER',
});

/** Daftar akun di server palsu; mengembalikan badan permintaan tulis yang diterima. */
function mockAccounts(accounts: Account[] = [ownerAccount, account({})]): unknown[] {
  const bodies: unknown[] = [];
  const record = async ({ request }: { request: Request }): Promise<Response> => {
    bodies.push(await request.json());
    return HttpResponse.json({ data: accounts[1] });
  };
  mockSignedIn(ownerUser);
  server.use(
    http.get(apiUrl('/users'), () =>
      HttpResponse.json({
        data: accounts,
        meta: { page: 1, pageSize: 20, total: accounts.length, totalPages: 1 },
      }),
    ),
    http.post(apiUrl('/users'), record),
    http.patch(apiUrl('/users/u-sari'), record),
    http.patch(apiUrl('/users/u-owner'), record),
    http.post(apiUrl('/users/u-sari/reset-password'), record),
  );
  return bodies;
}

const rowOf = async (username: string): Promise<HTMLElement> =>
  (await screen.findByRole('cell', { name: username })).closest('tr') as HTMLElement;

async function openDialog(button: HTMLElement): Promise<HTMLElement> {
  await userEvent.click(button);
  return screen.findByRole('dialog');
}

describe('halaman akun', () => {
  it('di HP, kolom yang disembunyikan dirangkum di bawah nama', async () => {
    mockAccounts([account({ canManualDispatch: true, isActive: false })]);

    renderApp('/users');

    const row = await rowOf('sari');
    expect(row).toHaveTextContent('@sari · Admin · Nonaktif');
    expect(row).toHaveTextContent('Boleh dispatch manual');
  });

  it('membuat akun ADMIN dengan izin dispatch manual', async () => {
    const bodies = mockAccounts();
    renderApp('/users');
    const dialog = await openDialog(await screen.findByRole('button', { name: 'Tambah akun' }));

    await userEvent.type(within(dialog).getByLabelText('Username'), 'budi');
    await userEvent.type(within(dialog).getByLabelText('Nama'), 'Budi');
    await userEvent.type(within(dialog).getByLabelText('Password awal'), 'sandi-panjang-1');
    await userEvent.click(within(dialog).getByLabelText('Boleh dispatch manual'));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(bodies).toEqual([
      {
        username: 'budi',
        name: 'Budi',
        role: 'ADMIN',
        password: 'sandi-panjang-1',
        canManualDispatch: true,
      },
    ]);
  });

  it('menolak password pendek di formulir', async () => {
    const bodies = mockAccounts();
    renderApp('/users');
    const dialog = await openDialog(await screen.findByRole('button', { name: 'Tambah akun' }));

    await userEvent.type(within(dialog).getByLabelText('Password awal'), 'pendek');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    expect(await within(dialog).findByText('Password minimal 10 karakter')).toBeInTheDocument();
    expect(bodies).toEqual([]);
  });

  it('dialog tetap terbuka bila server menolak', async () => {
    mockAccounts();
    server.use(
      http.post(apiUrl('/users'), () => apiError(409, 'USERNAME_TAKEN', 'Username sudah dipakai')),
    );
    renderApp('/users');
    const dialog = await openDialog(await screen.findByRole('button', { name: 'Tambah akun' }));

    await userEvent.type(within(dialog).getByLabelText('Username'), 'sari');
    await userEvent.type(within(dialog).getByLabelText('Nama'), 'Sari Dua');
    await userEvent.type(within(dialog).getByLabelText('Password awal'), 'sandi-panjang-1');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    expect(await screen.findByText('Username sudah dipakai')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('menonaktifkan akun setelah konfirmasi', async () => {
    const bodies = mockAccounts();
    renderApp('/users');
    const row = await rowOf('sari');

    const dialog = await openDialog(within(row).getByRole('button', { name: 'Nonaktifkan' }));
    expect(bodies).toEqual([]);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ya, nonaktifkan' }));

    await vi.waitFor(() => expect(bodies).toEqual([{ isActive: false }]));
  });

  it('daftar dimuat ulang setelah akun diubah', async () => {
    let isActive = true;
    mockAccounts();
    server.use(
      http.get(apiUrl('/users'), () =>
        HttpResponse.json({
          data: [account({ isActive })],
          meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
        }),
      ),
      http.patch(apiUrl('/users/u-sari'), () => {
        isActive = false;
        return HttpResponse.json({ data: account({ isActive }) });
      }),
    );
    renderApp('/users');
    const trigger = within(await rowOf('sari')).getByRole('button', { name: 'Nonaktifkan' });

    const dialog = await openDialog(trigger);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ya, nonaktifkan' }));

    await vi.waitFor(async () => expect(await rowOf('sari')).toHaveTextContent('Nonaktif'));
    expect(
      within(await rowOf('sari')).getByRole('button', { name: 'Aktifkan' }),
    ).toBeInTheDocument();
  });

  it('mereset password akun', async () => {
    const bodies = mockAccounts();
    renderApp('/users');
    const row = await rowOf('sari');

    const dialog = await openDialog(within(row).getByRole('button', { name: 'Reset password' }));
    await userEvent.type(within(dialog).getByLabelText('Password baru'), 'sandi-panjang-2');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await vi.waitFor(() => expect(bodies).toEqual([{ newPassword: 'sandi-panjang-2' }]));
  });

  it('mengubah nama dan izin dispatch manual akun ADMIN', async () => {
    const bodies = mockAccounts();
    renderApp('/users');
    const row = await rowOf('sari');
    const dialog = await openDialog(within(row).getByRole('button', { name: 'Ubah' }));

    await userEvent.type(within(dialog).getByLabelText('Nama'), ' Dewi');
    await userEvent.click(within(dialog).getByLabelText('Boleh dispatch manual'));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await vi.waitFor(() =>
      expect(bodies).toEqual([{ name: 'Sari Dewi', role: 'ADMIN', canManualDispatch: true }]),
    );
  });

  it('akun OWNER tidak ditawari nonaktif, dan hanya namanya yang bisa diubah', async () => {
    const bodies = mockAccounts();
    renderApp('/users');
    const row = await rowOf('owner');
    expect(within(row).queryByRole('button', { name: 'Nonaktifkan' })).toBeNull();

    const dialog = await openDialog(within(row).getByRole('button', { name: 'Ubah' }));

    expect(within(dialog).getByLabelText('Nama')).toBeInTheDocument();
    expect(within(dialog).queryByLabelText('Peran')).toBeNull();
    expect(within(dialog).queryByLabelText('Boleh dispatch manual')).toBeNull();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));
    // Backend menolak perubahan peran akun OWNER, jadi hanya nama yang boleh terkirim.
    await vi.waitFor(() => expect(bodies).toEqual([{ name: 'Pak Owner' }]));
  });

  it('OWNER mereset PIN Kunci Dispatch akun lain yang berizin', async () => {
    mockAccounts([ownerAccount, account({ canManualDispatch: true })]);
    const bodies: unknown[] = [];
    server.use(
      http.put(apiUrl('/users/u-sari/dispatch-key'), async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json({ data: { set: true, lockedUntil: null } });
      }),
    );
    renderApp('/users');
    const dialog = await openDialog(
      within(await rowOf('sari')).getByRole('button', { name: 'Reset PIN' }),
    );

    await userEvent.type(within(dialog).getByLabelText('PIN baru'), '483920');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan PIN' }));

    expect(await screen.findByText('PIN diganti')).toBeInTheDocument();
    expect(bodies).toEqual([{ pin: '483920' }]);
    // PIN sendiri diganti lewat header, dengan password.
    expect(within(await rowOf('owner')).queryByRole('button', { name: 'Reset PIN' })).toBeNull();
  });

  it('akun tanpa izin dispatch manual tidak punya PIN untuk direset', async () => {
    mockAccounts();
    renderApp('/users');

    expect(within(await rowOf('sari')).queryByRole('button', { name: 'Reset PIN' })).toBeNull();
  });
});
