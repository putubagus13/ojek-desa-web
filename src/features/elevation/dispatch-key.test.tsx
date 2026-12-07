import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { mockLiveDrivers } from '@/test/drivers';
import { adminUser, meOf, mockSignedIn, ownerUser, type User } from '@/test/fixtures';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';
import { useElevationStore } from '@/stores/elevation.store';

const KEY_BUTTON = /^Kunci (Dispatch|terbuka)/;

function signIn(user: User, dispatchKey = { set: true, lockedUntil: null as string | null }): void {
  mockSignedIn(user);
  server.use(
    http.get(apiUrl('/auth/me'), () => HttpResponse.json({ data: { ...meOf(user), dispatchKey } })),
  );
}

async function openKeyDialog(): Promise<HTMLElement> {
  await userEvent.click(await screen.findByRole('button', { name: KEY_BUTTON }));
  return screen.findByRole('dialog', { name: 'Kunci Dispatch' });
}

async function fillPins(dialog: HTMLElement, pin: string, repeat = pin): Promise<void> {
  await userEvent.type(within(dialog).getByLabelText('Password akun'), 'rahasia-saya');
  await userEvent.type(within(dialog).getByLabelText('PIN baru'), pin);
  await userEvent.type(within(dialog).getByLabelText('Ulangi PIN baru'), repeat);
  await userEvent.click(within(dialog).getByRole('button', { name: 'Simpan PIN' }));
}

describe('Kunci Dispatch di header (FR-AUTH-06)', () => {
  it.each([
    ['OWNER', ownerUser, true],
    ['ADMIN berizin', { ...adminUser, canManualDispatch: true }, true],
    ['ADMIN tanpa izin', adminUser, false],
    // Sisa izin dari peran lama tidak berlaku bagi koordinator.
    ['COORDINATOR', { ...adminUser, role: 'COORDINATOR' as const, canManualDispatch: true }, false],
  ])('%s', async (_label, user, visible) => {
    signIn(user);
    mockLiveDrivers([]);
    renderApp('/drivers');
    await screen.findByRole('button', { name: 'Keluar' });

    expect(screen.queryByRole('button', { name: KEY_BUTTON }) !== null).toBe(visible);
  });

  it('mengatur PIN pertama kali, dengan password akun', async () => {
    signIn(ownerUser, { set: false, lockedUntil: null });
    const bodies: unknown[] = [];
    server.use(
      http.put(apiUrl('/auth/dispatch-key'), async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json({ data: { set: true, lockedUntil: null } });
      }),
    );
    useElevationStore.getState().open('token-lama', new Date(Date.now() + 60_000));
    renderApp('/');
    const dialog = await openKeyDialog();
    expect(within(dialog).getByText(/belum punya PIN/)).toBeInTheDocument();

    await fillPins(dialog, '483920');

    expect(await screen.findByText('Kunci Dispatch disimpan')).toBeInTheDocument();
    expect(bodies).toEqual([{ password: 'rahasia-saya', newPin: '483920' }]);
    // PIN baru membuat token lama tidak sah.
    expect(useElevationStore.getState().token).toBeNull();
  });

  it.each([
    ['48392', '48392', 'PIN harus 6 angka'],
    ['483920', '483921', 'PIN tidak sama'],
  ])('menolak PIN %s / %s sebelum dikirim', async (pin, repeat, message) => {
    signIn(ownerUser);
    renderApp('/');
    const dialog = await openKeyDialog();

    await fillPins(dialog, pin, repeat);

    expect(await within(dialog).findByText(message)).toBeInTheDocument();
  });

  it('menyebut bila kunci sedang terblokir', async () => {
    signIn(ownerUser, { set: true, lockedUntil: new Date(Date.now() + 600_000).toISOString() });
    renderApp('/');

    const dialog = await openKeyDialog();

    expect(within(dialog).getByText(/Terblokir sampai/)).toBeInTheDocument();
  });

  it('menampilkan sisa waktu saat terbuka dan bisa dikunci lagi', async () => {
    signIn(ownerUser);
    useElevationStore.getState().open('token', new Date(Date.now() + 600_000));
    renderApp('/');
    const dialog = await openKeyDialog();
    expect(screen.getByText(/^Kunci terbuka (9:5\d|10:00)$/)).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Kunci lagi' }));

    expect(useElevationStore.getState().token).toBeNull();
    expect(within(dialog).queryByRole('button', { name: 'Kunci lagi' })).toBeNull();
  });
});
