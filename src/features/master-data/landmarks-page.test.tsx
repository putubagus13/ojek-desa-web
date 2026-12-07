import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { choose } from '@/test/choose';
import { mockSignedIn, ownerUser } from '@/test/fixtures';
import { landmark, zone } from '@/test/master-data';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';
import { parseCoordinates } from './coordinates';

const pasar = landmark({});
const sekolah = landmark({ id: 'l-sd', name: 'SD Negeri', zoneId: 'z-b', zoneCode: 'B' });

/** Mengembalikan badan permintaan tulis yang diterima server palsu. */
function mockLandmarks(): unknown[] {
  const bodies: unknown[] = [];
  const record = async ({ request }: { request: Request }): Promise<Response> => {
    bodies.push(await request.json());
    return HttpResponse.json({ data: pasar });
  };
  mockSignedIn(ownerUser);
  server.use(
    http.get(apiUrl('/zones'), () =>
      HttpResponse.json({
        data: [zone({}), zone({ id: 'z-b', code: 'B', name: 'Dusun Kelod' })],
      }),
    ),
    http.get(apiUrl('/landmarks'), () => HttpResponse.json({ data: [pasar, sekolah] })),
    http.get(apiUrl('/landmark-distances'), () => HttpResponse.json({ data: [] })),
    http.post(apiUrl('/landmarks'), record),
    http.patch(apiUrl('/landmarks/l-pasar'), record),
  );
  return bodies;
}

const rowOf = async (name: string): Promise<HTMLElement> =>
  (await screen.findByRole('button', { name })).closest('tr') as HTMLElement;

async function openDialog(button: HTMLElement): Promise<HTMLElement> {
  await userEvent.click(button);
  return screen.findByRole('dialog');
}

const openCreate = async (): Promise<HTMLElement> =>
  openDialog(await screen.findByRole('button', { name: 'Tambah patokan' }));

describe('halaman patokan', () => {
  it('menyaring menurut zona dan nama', async () => {
    mockLandmarks();
    renderApp('/master/landmarks');
    await rowOf('SD Negeri');

    await choose(screen.getByLabelText('Saring zona'), 'A · Dusun Kaja');
    expect(screen.queryByRole('button', { name: 'SD Negeri' })).toBeNull();

    await choose(screen.getByLabelText('Saring zona'), 'Semua zona');
    await userEvent.type(screen.getByLabelText('Cari patokan'), 'sd');
    expect(screen.queryByRole('button', { name: 'Pasar Desa' })).toBeNull();
    expect(screen.getByRole('button', { name: 'SD Negeri' })).toBeInTheDocument();
  });

  it('menandai di peta patokan yang dipilih dari daftar', async () => {
    mockLandmarks();
    renderApp('/master/landmarks');
    const name = await screen.findByRole('button', { name: 'SD Negeri' });
    const map = screen.getByRole('application', { name: 'Peta patokan' });
    expect(map).not.toHaveTextContent('SD Negeri');

    await userEvent.click(name);

    expect(name).toHaveAttribute('aria-pressed', 'true');
    await vi.waitFor(() => expect(map).toHaveTextContent('SD Negeri'));
  });

  it('membuat patokan dari koordinat yang ditempel', async () => {
    const bodies = mockLandmarks();
    renderApp('/master/landmarks');
    const dialog = await openCreate();

    await userEvent.type(within(dialog).getByLabelText('Nama'), 'Balai Banjar');
    await choose(await within(dialog).findByLabelText('Zona'), 'B · Dusun Kelod');
    await userEvent.type(within(dialog).getByLabelText(/Koordinat/), '-8.41, 115.19');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(bodies).toEqual([{ name: 'Balai Banjar', zoneId: 'z-b', lat: -8.41, lng: 115.19 }]);
  });

  it('menolak isian tanpa zona atau dengan koordinat tidak sah', async () => {
    const bodies = mockLandmarks();
    renderApp('/master/landmarks');
    const dialog = await openCreate();

    await userEvent.type(within(dialog).getByLabelText(/Koordinat/), '115.19, -8.41');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    expect(await within(dialog).findByText('Zona wajib dipilih')).toBeInTheDocument();
    expect(within(dialog).getByText(/Koordinat tidak sah/)).toBeInTheDocument();
    expect(bodies).toEqual([]);
  });

  it('klik di peta mengisi koordinat', async () => {
    mockLandmarks();
    renderApp('/master/landmarks');
    const dialog = await openCreate();
    const field = within(dialog).getByLabelText(/Koordinat/);
    expect(field).toHaveValue('');

    fireEvent.click(within(dialog).getByRole('application', { name: 'Peta lokasi' }));

    await vi.waitFor(() =>
      expect(parseCoordinates((field as HTMLInputElement).value)).not.toBeNull(),
    );
  });

  it('mengubah patokan', async () => {
    const bodies = mockLandmarks();
    renderApp('/master/landmarks');
    const row = await rowOf('Pasar Desa');
    const dialog = await openDialog(within(row).getByRole('button', { name: 'Ubah' }));
    expect(within(dialog).getByLabelText(/Koordinat/)).toHaveValue('-8.4095, 115.1889');

    await userEvent.type(within(dialog).getByLabelText('Nama'), ' Kaja');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await vi.waitFor(() =>
      expect(bodies).toEqual([
        { name: 'Pasar Desa Kaja', zoneId: 'z-a', lat: -8.4095, lng: 115.1889 },
      ]),
    );
  });

  it('menghapus patokan setelah konfirmasi', async () => {
    let deleted = 0;
    mockLandmarks();
    server.use(
      http.delete(apiUrl('/landmarks/l-sd'), () => {
        deleted += 1;
        return HttpResponse.json({ data: null });
      }),
    );
    renderApp('/master/landmarks');
    const row = await rowOf('SD Negeri');
    const dialog = await openDialog(within(row).getByRole('button', { name: 'Hapus' }));
    expect(deleted).toBe(0);

    await userEvent.click(within(dialog).getByRole('button', { name: 'Ya, hapus' }));

    await vi.waitFor(() => expect(deleted).toBe(1));
  });
});
