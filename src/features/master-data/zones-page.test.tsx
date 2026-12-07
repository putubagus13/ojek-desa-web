import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { adminUser, apiError, mockSignedIn, ownerUser } from '@/test/fixtures';
import { zone } from '@/test/master-data';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

const kaja = zone({ id: 'z-a', code: 'A', name: 'Dusun Kaja', neighborIds: ['z-b'] });
const kelod = zone({ id: 'z-b', code: 'B', name: 'Dusun Kelod', neighborIds: ['z-a'] });

/** Mengembalikan badan permintaan tulis yang diterima server palsu. */
function mockZones(zones = [kaja, kelod]): unknown[] {
  const bodies: unknown[] = [];
  const record = async ({ request }: { request: Request }): Promise<Response> => {
    bodies.push(await request.json());
    return HttpResponse.json({ data: kaja });
  };
  mockSignedIn(ownerUser);
  server.use(
    http.get(apiUrl('/zones'), () => HttpResponse.json({ data: zones })),
    http.post(apiUrl('/zones'), record),
    http.patch(apiUrl('/zones/z-a'), record),
  );
  return bodies;
}

// Dicari lewat nama: kode zona juga muncul di kolom tetangga zona lain.
const rowOf = async (name: string): Promise<HTMLElement> =>
  (await screen.findByRole('cell', { name: new RegExp(`^${name}`) })).closest('tr') as HTMLElement;

async function openDialog(button: HTMLElement): Promise<HTMLElement> {
  await userEvent.click(button);
  return screen.findByRole('dialog');
}

describe('halaman zona', () => {
  it('menampilkan zona beserta kode tetangganya', async () => {
    mockZones();

    renderApp('/master/zones');

    const row = await rowOf('Dusun Kaja');
    expect(within(row).getByRole('cell', { name: 'A' })).toBeInTheDocument();
    expect(within(row).getByRole('cell', { name: 'B' })).toBeInTheDocument();
  });

  it('di HP, tetangga dan jumlah patokan dirangkum di bawah nama', async () => {
    mockZones([{ ...kaja, landmarkCount: 3 }, kelod]);

    renderApp('/master/zones');

    expect(await rowOf('Dusun Kaja')).toHaveTextContent('Tetangga B · 3 patokan');
  });

  it('membuat zona dengan kode huruf besar dan satu tetangga', async () => {
    const bodies = mockZones([kaja]);
    renderApp('/master/zones');
    const dialog = await openDialog(await screen.findByRole('button', { name: 'Tambah zona' }));

    await userEvent.type(within(dialog).getByLabelText('Kode'), 'c1');
    await userEvent.type(within(dialog).getByLabelText('Nama'), 'Dusun Tengah');
    await userEvent.click(within(dialog).getByLabelText('A · Dusun Kaja'));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(bodies).toEqual([{ code: 'C1', name: 'Dusun Tengah', neighborIds: ['z-a'] }]);
  });

  it('menolak kode yang bukan huruf atau angka', async () => {
    const bodies = mockZones();
    renderApp('/master/zones');
    const dialog = await openDialog(await screen.findByRole('button', { name: 'Tambah zona' }));

    await userEvent.type(within(dialog).getByLabelText('Kode'), 'a-1');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    expect(await within(dialog).findByText('Hanya huruf dan angka')).toBeInTheDocument();
    expect(bodies).toEqual([]);
  });

  it('mengganti seluruh set tetangga, tanpa menawarkan dirinya sendiri', async () => {
    const bodies = mockZones();
    renderApp('/master/zones');
    const row = await rowOf('Dusun Kaja');
    const dialog = await openDialog(within(row).getByRole('button', { name: 'Ubah' }));
    expect(within(dialog).queryByLabelText('A · Dusun Kaja')).toBeNull();

    await userEvent.click(within(dialog).getByLabelText('B · Dusun Kelod'));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await vi.waitFor(() =>
      expect(bodies).toEqual([{ code: 'A', name: 'Dusun Kaja', neighborIds: [] }]),
    );
  });

  it('menghapus setelah konfirmasi lalu memuat ulang daftar', async () => {
    let zones = [kaja, kelod];
    mockZones();
    server.use(
      http.get(apiUrl('/zones'), () => HttpResponse.json({ data: zones })),
      http.delete(apiUrl('/zones/z-b'), () => {
        zones = [kaja];
        return HttpResponse.json({ data: null });
      }),
    );
    renderApp('/master/zones');
    const row = await rowOf('Dusun Kelod');
    const dialog = await openDialog(within(row).getByRole('button', { name: 'Hapus' }));

    await userEvent.click(within(dialog).getByRole('button', { name: 'Ya, hapus' }));

    await vi.waitFor(() => expect(screen.queryByText('Dusun Kelod')).toBeNull());
  });

  it('menjelaskan mengapa zona yang masih dipakai tidak bisa dihapus', async () => {
    mockZones();
    server.use(
      http.delete(apiUrl('/zones/z-a'), () =>
        apiError(409, 'ZONE_IN_USE', 'Zona masih punya patokan.'),
      ),
    );
    renderApp('/master/zones');
    const row = await rowOf('Dusun Kaja');
    const dialog = await openDialog(within(row).getByRole('button', { name: 'Hapus' }));

    await userEvent.click(within(dialog).getByRole('button', { name: 'Ya, hapus' }));

    expect(await screen.findByText('Zona masih punya patokan.')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('hanya untuk OWNER', async () => {
    mockSignedIn(adminUser);

    renderApp('/master/zones');

    expect(await screen.findByText('Anda tidak punya akses ke halaman ini.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Zona' })).toBeNull();
  });
});
