import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { driver, mockDriver, type Driver } from '@/test/drivers';
import { adminUser, apiError, mockSignedIn, ownerUser, type User } from '@/test/fixtures';
import { mockOrders } from '@/test/orders';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

const PHOTO_PATH = '/api/v1/drivers/d-wayan/photo';

beforeEach(() => {
  // jsdom tidak punya penyimpanan blob.
  URL.createObjectURL = vi.fn(() => 'blob:foto');
  URL.revokeObjectURL = vi.fn();
});

function openProfile(overrides: Partial<Driver> = {}, user: User = ownerUser): void {
  const current = driver(overrides);
  mockSignedIn(user);
  mockOrders([]);
  mockDriver(() => current);
  renderApp('/drivers/d-wayan');
}

const imageFile = (type = 'image/png', size = 10): File =>
  new File([new Uint8Array(size)], 'foto.png', { type });

describe('profil driver', () => {
  it('menampilkan data diri, kendaraan, dan status akun', async () => {
    openProfile();

    expect(await screen.findByRole('heading', { name: 'Wayan' })).toBeInTheDocument();
    const data = screen.getByRole('region', { name: 'Data driver' });
    expect(data).toHaveTextContent('6281234567890');
    expect(data).toHaveTextContent('Honda Beat');
    expect(data).toHaveTextContent('DK 1234 AB');
    const summary = screen.getByRole('region', { name: 'Ringkasan driver' });
    expect(summary).toHaveTextContent('Aktif');
    expect(summary).toHaveTextContent('Tidak bertugas');
  });

  it('OWNER mengubah data driver', async () => {
    const bodies: unknown[] = [];
    openProfile();
    server.use(
      http.patch(apiUrl('/drivers/d-wayan'), async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json({ data: driver() });
      }),
    );

    await userEvent.click(await screen.findByRole('button', { name: 'Ubah data' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.clear(within(dialog).getByLabelText('Motor'));
    await userEvent.type(within(dialog).getByLabelText('Motor'), 'Honda Vario');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(bodies).toEqual([
      { name: 'Wayan', phone: '6281234567890', vehicle: 'Honda Vario', plate: 'DK 1234 AB' },
    ]);
  });

  it('ADMIN hanya bisa melihat', async () => {
    openProfile({}, adminUser);

    await screen.findByRole('heading', { name: 'Wayan' });

    expect(screen.queryByRole('button', { name: 'Ubah data' })).toBeNull();
    expect(screen.queryByLabelText('Unggah foto')).toBeNull();
  });

  it('menjelaskan bila driver tidak ditemukan', async () => {
    mockSignedIn(ownerUser);
    server.use(
      http.get(apiUrl('/drivers/hilang'), () =>
        apiError(404, 'DRIVER_NOT_FOUND', 'Driver tidak ditemukan'),
      ),
    );

    renderApp('/drivers/hilang');

    expect(await screen.findByRole('alert')).toHaveTextContent('Driver tidak ditemukan');
  });
});

describe('foto driver', () => {
  it('diambil dengan token lalu ditampilkan', async () => {
    const tokens: (string | null)[] = [];
    openProfile({ photoUrl: PHOTO_PATH });
    server.use(
      http.get(apiUrl('/drivers/d-wayan/photo'), ({ request }) => {
        tokens.push(request.headers.get('Authorization'));
        return new HttpResponse(new Uint8Array([1, 2, 3]), {
          headers: { 'Content-Type': 'image/png' },
        });
      }),
    );

    expect(await screen.findByRole('img', { name: 'Foto Wayan' })).toHaveAttribute(
      'src',
      'blob:foto',
    );
    expect(tokens).toEqual(['Bearer token-uji']);
  });

  it('mengunggah foto sebagai multipart', async () => {
    const types: string[] = [];
    openProfile();
    server.use(
      http.post(apiUrl('/drivers/d-wayan/photo'), ({ request }) => {
        types.push(request.headers.get('Content-Type') ?? '');
        return HttpResponse.json({ data: driver() });
      }),
    );

    await userEvent.upload(await screen.findByLabelText('Unggah foto'), imageFile());

    expect(await screen.findByText('Foto disimpan')).toBeInTheDocument();
    expect(types[0]).toContain('multipart/form-data');
  });

  it.each([
    ['bukan gambar yang didukung', imageFile('image/gif'), 'Foto harus JPEG, PNG, atau WebP'],
    ['lebih dari 2 MB', imageFile('image/png', 2 * 1024 * 1024 + 1), 'Foto maksimal 2 MB'],
  ])('menolak berkas %s tanpa mengunggahnya', async (_, file, message) => {
    openProfile();
    // Tanpa handler unggah: permintaan apa pun ke sana menggagalkan test.
    const input = await screen.findByLabelText('Unggah foto');

    await userEvent.setup({ applyAccept: false }).upload(input, file);

    expect(await screen.findByText(message)).toBeInTheDocument();
  });

  it('foto yang diganti diunduh ulang', async () => {
    let downloads = 0;
    openProfile({ photoUrl: PHOTO_PATH });
    server.use(
      http.get(apiUrl('/drivers/d-wayan/photo'), () => {
        downloads += 1;
        return new HttpResponse(new Uint8Array([downloads]));
      }),
      http.post(apiUrl('/drivers/d-wayan/photo'), () => HttpResponse.json({ data: driver() })),
    );
    await screen.findByRole('img', { name: 'Foto Wayan' });

    await userEvent.upload(screen.getByLabelText('Unggah foto'), imageFile());

    await vi.waitFor(() => expect(downloads).toBe(2));
  });

  it('menghapus foto setelah konfirmasi', async () => {
    let deleted = false;
    openProfile({ photoUrl: PHOTO_PATH });
    server.use(
      http.get(apiUrl('/drivers/d-wayan/photo'), () => new HttpResponse(new Uint8Array([1]))),
      http.delete(apiUrl('/drivers/d-wayan/photo'), () => {
        deleted = true;
        return HttpResponse.json({ data: driver() });
      }),
    );

    await userEvent.click(await screen.findByRole('button', { name: 'Hapus' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Ya, hapus' }));

    await vi.waitFor(() => expect(deleted).toBe(true));
  });
});
