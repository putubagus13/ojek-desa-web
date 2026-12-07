import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { choose } from '@/test/choose';
import { driver, liveDriver, mockDriver, mockDrivers, mockLiveDrivers } from '@/test/drivers';
import { adminUser, apiError, mockSignedIn, ownerUser, type User } from '@/test/fixtures';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

const coordinator: User = { ...adminUser, id: 'u-koor', name: 'Koor', role: 'COORDINATOR' };
const pending = driver({
  id: 'd-made',
  name: 'Made',
  plate: 'DK 5678 CD',
  accountStatus: 'PENDING_ACTIVATION',
  linked: false,
});

function openList(user: User = ownerUser): URL[] {
  mockSignedIn(user);
  const requests = mockDrivers([driver(), pending]);
  renderApp('/drivers/manage');
  return requests;
}

async function openAddDialog(): Promise<HTMLElement> {
  await userEvent.click(await screen.findByRole('button', { name: 'Tambah driver' }));
  return screen.findByRole('dialog');
}

async function fillDriver(dialog: HTMLElement, phone: string, plate: string): Promise<void> {
  const field = (label: string) => within(dialog).getByLabelText(label);
  await userEvent.type(field('Nama'), 'Nyoman');
  await userEvent.type(field('Nomor WA'), phone);
  await userEvent.type(field('Motor'), 'Yamaha Mio');
  await userEvent.type(field('Plat nomor'), plate);
  await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));
}

describe('daftar semua driver', () => {
  it('menampilkan juga driver yang belum aktif beserta status akunnya', async () => {
    openList();

    const row = (await screen.findByRole('link', { name: 'Made' })).closest('tr')!;

    expect(row).toHaveTextContent('Belum tertaut');
    expect(row).toHaveTextContent('DK 5678 CD');
    expect(screen.getByRole('link', { name: 'Wayan' })).toHaveAttribute('href', '/drivers/d-wayan');
  });

  it('mencari dan menyaring status akun lewat API', async () => {
    const requests = openList();
    await screen.findByRole('link', { name: 'Made' });

    await userEvent.type(screen.getByLabelText('Cari nama, nomor, atau plat'), 'made');
    await userEvent.click(screen.getByRole('button', { name: 'Cari' }));
    await choose(screen.getByLabelText('Status akun'), 'Belum tertaut');

    await vi.waitFor(() => {
      const last = requests.at(-1)!.searchParams;
      expect(last.get('q')).toBe('made');
      expect(last.get('accountStatus')).toBe('PENDING_ACTIVATION');
    });
  });

  it('OWNER menambah driver lalu dibawa ke profilnya', async () => {
    const bodies: unknown[] = [];
    const created = driver({ id: 'd-baru', name: 'Nyoman', accountStatus: 'PENDING_ACTIVATION' });
    openList();
    mockDriver(() => created);
    server.use(
      http.post(apiUrl('/drivers'), async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json({ data: created });
      }),
    );

    await fillDriver(await openAddDialog(), '0812-9999-0000', 'dk 4321 xy');

    expect(await screen.findByRole('heading', { name: 'Nyoman' })).toBeInTheDocument();
    expect(bodies).toEqual([
      { name: 'Nyoman', phone: '0812-9999-0000', vehicle: 'Yamaha Mio', plate: 'dk 4321 xy' },
    ]);
  });

  it('menolak nomor dan plat yang tidak sah sebelum dikirim', async () => {
    openList();
    const dialog = await openAddDialog();

    await fillDriver(dialog, '12345', 'MOTOR BARU');

    expect(await within(dialog).findByText('Nomor WA tidak valid')).toBeInTheDocument();
    expect(within(dialog).getByText('Plat nomor tidak valid')).toBeInTheDocument();
  });

  it('dialog tetap terbuka bila server menolak', async () => {
    openList();
    server.use(
      http.post(apiUrl('/drivers'), () =>
        apiError(409, 'DRIVER_PHONE_TAKEN', 'Nomor sudah dipakai driver lain'),
      ),
    );

    await fillDriver(await openAddDialog(), '081299990000', 'DK 4321 XY');

    expect(await screen.findByText('Nomor sudah dipakai driver lain')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('ADMIN melihat daftar tanpa tombol tambah', async () => {
    openList(adminUser);

    await screen.findByRole('link', { name: 'Made' });

    expect(screen.queryByRole('button', { name: 'Tambah driver' })).toBeNull();
  });
});

describe('akses data driver', () => {
  it('panel OWNER punya tab Semua driver dan nama menuju profil', async () => {
    mockSignedIn(ownerUser);
    mockLiveDrivers([liveDriver()]);

    renderApp('/drivers');

    expect(await screen.findByRole('link', { name: 'Wayan' })).toHaveAttribute(
      'href',
      '/drivers/d-wayan',
    );
    expect(screen.getByRole('link', { name: 'Semua driver' })).toBeInTheDocument();
  });

  it('koordinator hanya melihat panel, tanpa tautan profil', async () => {
    mockSignedIn(coordinator);
    mockLiveDrivers([liveDriver()]);

    renderApp('/drivers');

    await screen.findByText('Wayan');
    expect(screen.queryByRole('link', { name: 'Wayan' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Semua driver' })).toBeNull();
  });

  it.each(['/drivers/manage', '/drivers/d-wayan'])('koordinator ditolak di %s', async (path) => {
    mockSignedIn(coordinator);

    renderApp(path);

    expect(await screen.findByText('Anda tidak punya akses ke halaman ini.')).toBeInTheDocument();
  });
});
