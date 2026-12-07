import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { ELEVATION_HEADER } from '@/lib/api/constants';
import { useElevationStore } from '@/stores/elevation.store';
import { mockMode } from '@/test/dispatch-mode';
import { sockets } from '@/test/fake-socket';
import { adminUser, meOf, mockSignedIn, ownerUser } from '@/test/fixtures';
import { fillUnlock, mockManual } from '@/test/manual-dispatch';
import { detailPanel } from '@/test/order-detail';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';
import { onShift } from '@/test/shifts';

const MANUAL_TEXT = /Mode dispatch Manual/;
const BOT_TEXT = /Bot bermasalah — pertimbangkan mode Manual/;

describe('banner mode dan kesehatan bot (FR-DSP-08, 09)', () => {
  it('keadaan normal: hanya keterangan mode di Papan Order', async () => {
    mockSignedIn(ownerUser);

    renderApp('/');

    expect(await screen.findByText('Mode: Otomatis')).toBeInTheDocument();
    expect(screen.queryByText(MANUAL_TEXT)).toBeNull();
    expect(screen.queryByText(BOT_TEXT)).toBeNull();
  });

  it.each([
    ['OWNER', ownerUser, 1],
    ['ADMIN', adminUser, 0],
  ])('mode Manual terlihat oleh %s', async (_label, user, links) => {
    mockSignedIn(user);
    mockMode('MANUAL');

    renderApp('/');

    expect(await screen.findByText(MANUAL_TEXT)).toBeInTheDocument();
    expect(screen.queryByText('Mode: Otomatis')).toBeNull();
    expect(screen.queryAllByRole('link', { name: 'Ubah mode' })).toHaveLength(links);
  });

  it('bot bermasalah muncul sendiri lewat realtime', async () => {
    mockSignedIn(ownerUser);
    renderApp('/');
    await screen.findByText('Mode: Otomatis');

    mockMode('AUTO', 'degraded');
    sockets.at(-1)!.receive('bot.health', { healthy: false });

    expect(await screen.findByText(BOT_TEXT)).toBeInTheDocument();
  });

  it('bot yang sengaja dimatikan bukan masalah', async () => {
    mockSignedIn(ownerUser);
    mockMode('AUTO', 'disabled');

    renderApp('/');

    expect(await screen.findByText('Mode: Otomatis')).toBeInTheDocument();
    expect(screen.queryByText(BOT_TEXT)).toBeNull();
  });
});

describe('ubah mode global (OWNER + kunci)', () => {
  it('mengirim mode baru dengan alasan dan token', async () => {
    mockSignedIn(ownerUser);
    useElevationStore.getState().open('tok-1', new Date(Date.now() + 600_000));
    const sent: unknown[] = [];
    server.use(
      http.get(apiUrl('/auth/me'), () =>
        HttpResponse.json({
          data: { ...meOf(ownerUser), dispatchKey: { set: true, lockedUntil: null } },
        }),
      ),
      // Tab tarif di halaman Pengaturan memuat patokan.
      http.get(apiUrl('/landmarks'), () => HttpResponse.json({ data: [] })),
      http.put(apiUrl('/dispatch/mode'), async ({ request }) => {
        sent.push([await request.json(), request.headers.get(ELEVATION_HEADER)]);
        return HttpResponse.json({ data: {} });
      }),
    );
    renderApp('/settings');
    await userEvent.click(await screen.findByRole('tab', { name: 'Dispatch & driver' }));
    const card = await screen.findByRole('region', { name: 'Mode dispatch' });

    await userEvent.click(await within(card).findByRole('button', { name: 'Ubah ke Manual' }));
    const dialog = await screen.findByRole('dialog', { name: 'Ubah mode dispatch ke Manual' });
    await fillUnlock(dialog, 'Bot sering terlambat');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ubah mode' }));

    expect(await screen.findByText('Mode dispatch diubah')).toBeInTheDocument();
    expect(sent).toEqual([[{ mode: 'MANUAL', reason: 'Bot sering terlambat' }, 'tok-1']]);
  });
});

describe('mode diubah orang lain saat dialog terbuka', () => {
  it('menutup dialog, supaya tidak membalik perubahan itu tanpa disadari', async () => {
    mockSignedIn(ownerUser);
    server.use(http.get(apiUrl('/landmarks'), () => HttpResponse.json({ data: [] })));
    renderApp('/settings');
    await userEvent.click(await screen.findByRole('tab', { name: 'Dispatch & driver' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Ubah ke Manual' }));
    await screen.findByRole('dialog', { name: 'Ubah mode dispatch ke Manual' });

    mockMode('MANUAL');
    sockets.at(-1)!.receive('dispatch.mode_changed', {});

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});

describe('tombol utama di detail order mengikuti mode (FR-DSP-02)', () => {
  /** Menunggu tombol kirim berlabel `send`, yang baru benar setelah mode dimuat. */
  const buttons = async (send: string): Promise<(string | null)[]> => {
    renderApp('/orders/o-1');
    const panel = await detailPanel();
    await within(panel).findByRole('button', { name: send });
    const found = within(panel).queryAllByRole('button', { name: /^(Kirim|Pilih driver)/ });
    return found.map((button) => button.textContent);
  };

  it('Otomatis: kirim ke driver lebih dulu', async () => {
    mockManual();

    expect(await buttons('Kirim ke driver')).toEqual(['Kirim ke driver', 'Pilih driver']);
  });

  it('Manual: pilih driver lebih dulu, kirim otomatis tetap ada', async () => {
    mockManual();
    mockMode('MANUAL');

    expect(await buttons('Kirim otomatis')).toEqual(['Pilih driver', 'Kirim otomatis']);
  });

  it('Manual tanpa izin: tetap bisa mengirim seperti biasa', async () => {
    mockManual({ user: adminUser });
    mockMode('MANUAL');
    server.use(onShift(adminUser.id));

    expect(await buttons('Kirim ke driver')).toEqual(['Kirim ke driver']);
  });
});
