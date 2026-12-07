import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { choose } from '@/test/choose';
import { apiError, mockSignedIn, ownerUser } from '@/test/fixtures';
import { landmark, zone } from '@/test/master-data';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

const pasar = landmark({});
const sekolah = landmark({ id: 'l-sd', name: 'SD Negeri' });
const AT = '2026-12-07T01:00:00.000Z';

/** Mengembalikan badan permintaan koreksi yang diterima server palsu. */
function mockDistances(): unknown[] {
  const bodies: unknown[] = [];
  const stored = [
    { fromId: 'l-pasar', toId: 'l-sd', meters: 4800, isManual: false, updatedAt: AT },
    { fromId: 'l-sd', toId: 'l-pasar', meters: 5250, isManual: true, updatedAt: AT },
  ];
  mockSignedIn(ownerUser);
  server.use(
    http.get(apiUrl('/zones'), () => HttpResponse.json({ data: [zone({})] })),
    http.get(apiUrl('/landmarks'), () => HttpResponse.json({ data: [pasar, sekolah] })),
    http.get(apiUrl('/landmark-distances'), ({ request }) => {
      const params = new URL(request.url).searchParams;
      const data = stored.filter(
        (item) =>
          item.fromId === (params.get('fromId') ?? item.fromId) &&
          item.toId === (params.get('toId') ?? item.toId),
      );
      return HttpResponse.json({ data });
    }),
    http.patch(apiUrl('/landmark-distances'), async ({ request }) => {
      bodies.push(await request.json());
      return HttpResponse.json({ data: [] });
    }),
  );
  return bodies;
}

const openDistances = async (): Promise<void> =>
  userEvent.click(await screen.findByRole('tab', { name: 'Jarak antar patokan' }));

async function chooseOrigin(): Promise<HTMLElement> {
  await openDistances();
  await choose(await screen.findByLabelText('Dari patokan'), 'Pasar Desa');
  const section = screen.getByRole('region', { name: 'Jarak antar patokan' });
  return (await within(section).findByRole('cell', { name: 'SD Negeri' })).closest(
    'tr',
  ) as HTMLElement;
}

describe('jarak antar patokan', () => {
  it('menampilkan jarak pergi dan pulang, dengan tanda koreksi manual', async () => {
    mockDistances();
    renderApp('/master/landmarks');

    const row = await chooseOrigin();

    await vi.waitFor(() => expect(row).toHaveTextContent('4,8 km'));
    expect(within(row).getByRole('cell', { name: '5,25 km manual' })).toBeInTheDocument();
  });

  it('mengoreksi jarak untuk dua arah', async () => {
    const bodies = mockDistances();
    renderApp('/master/landmarks');
    const row = await chooseOrigin();
    await userEvent.click(within(row).getByRole('button', { name: 'Koreksi' }));
    const dialog = await screen.findByRole('dialog');

    await userEvent.type(within(dialog).getByLabelText('Jarak (km)'), '5,1');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await vi.waitFor(() =>
      expect(bodies).toEqual([
        { fromId: 'l-pasar', toId: 'l-sd', meters: 5100, bothDirections: true },
      ]),
    );
  });

  it('bisa mengoreksi arah pergi saja', async () => {
    const bodies = mockDistances();
    renderApp('/master/landmarks');
    const row = await chooseOrigin();
    await userEvent.click(within(row).getByRole('button', { name: 'Koreksi' }));
    const dialog = await screen.findByRole('dialog');

    await userEvent.type(within(dialog).getByLabelText('Jarak (km)'), '3');
    await userEvent.click(within(dialog).getByLabelText('Berlaku dua arah'));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await vi.waitFor(() =>
      expect(bodies).toEqual([
        { fromId: 'l-pasar', toId: 'l-sd', meters: 3000, bothDirections: false },
      ]),
    );
  });

  it('melaporkan hasil hitung ulang, termasuk pasangan yang tidak terhubung', async () => {
    mockDistances();
    server.use(
      http.post(apiUrl('/landmarks/distances/recompute'), () =>
        HttpResponse.json({
          data: {
            computed: 1,
            skippedManual: 1,
            unreachable: [{ fromId: 'l-sd', toId: 'l-pasar' }],
          },
        }),
      ),
    );
    renderApp('/master/landmarks');

    await openDistances();
    await userEvent.click(screen.getByRole('button', { name: 'Hitung ulang jarak' }));

    const result = await screen.findByRole('status', { name: 'Hasil hitung ulang' });
    expect(result).toHaveTextContent('1 pasangan dihitung, 1 koreksi manual dipertahankan.');
    expect(result).toHaveTextContent('SD Negeri → Pasar Desa');
  });

  it('menampilkan pesan bila layanan rute tidak terjangkau', async () => {
    mockDistances();
    server.use(
      http.post(apiUrl('/landmarks/distances/recompute'), () =>
        apiError(502, 'ROUTING_UNAVAILABLE', 'Layanan rute tidak terjangkau.'),
      ),
    );
    renderApp('/master/landmarks');

    await openDistances();
    await userEvent.click(screen.getByRole('button', { name: 'Hitung ulang jarak' }));

    expect(await screen.findByText('Layanan rute tidak terjangkau.')).toBeInTheDocument();
  });
});
