import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { driver, mockDriver, type Driver } from '@/test/drivers';
import { adminUser, apiError, mockSignedIn, ownerUser, type User } from '@/test/fixtures';
import { sockets } from '@/test/fake-socket';
import { mockOrders } from '@/test/orders';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';

const LINK = {
  link: 'https://t.me/ojek_uji_bot?start=kode-rahasia',
  qrCode: 'data:image/png;base64,QVNEQUI=',
  expiresAt: '2026-12-08T03:30:00.000Z',
};

/** Profil dengan data yang bisa berubah di tengah test. */
function openProfile(overrides: Partial<Driver> = {}, user: User = ownerUser) {
  let current = driver(overrides);
  mockSignedIn(user);
  mockOrders([]);
  mockDriver(() => current);
  renderApp('/drivers/d-wayan');
  return {
    change: (next: Partial<Driver>) => {
      current = { ...current, ...next };
    },
  };
}

function mockLink(): { calls: number } {
  const state = { calls: 0 };
  server.use(
    http.post(apiUrl('/drivers/d-wayan/activation-link'), () => {
      state.calls += 1;
      return HttpResponse.json({ data: LINK });
    }),
  );
  return state;
}

async function openLinkDialog(button: string): Promise<HTMLElement> {
  await userEvent.click(await screen.findByRole('button', { name: button }));
  return screen.findByRole('dialog');
}

describe('link aktivasi', () => {
  it('memperingatkan bahwa tautan lama dilepas sebelum membuat ulang', async () => {
    openProfile();
    const state = mockLink();

    const dialog = await openLinkDialog('Buat ulang link');

    expect(dialog).toHaveTextContent('Tautan Telegram yang sekarang langsung dilepas');
    expect(state.calls).toBe(0);
  });

  it('menampilkan QR, link, dan masa berlaku, lalu bisa disalin', async () => {
    const user = userEvent.setup();
    openProfile({ accountStatus: 'PENDING_ACTIVATION', linked: false });
    mockLink();
    await user.click(await screen.findByRole('button', { name: 'Buat link aktivasi' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).not.toHaveTextContent('langsung dilepas');

    await user.click(within(dialog).getByRole('button', { name: 'Buat link' }));

    expect(await within(dialog).findByRole('img', { name: 'QR link aktivasi' })).toHaveAttribute(
      'src',
      LINK.qrCode,
    );
    expect(dialog).toHaveTextContent(LINK.link);
    // Ditampilkan menurut app.timezone (WIB pada test).
    expect(dialog).toHaveTextContent('8 Des 2026, 10.30');
    await user.click(within(dialog).getByRole('button', { name: 'Salin' }));
    expect(await navigator.clipboard.readText()).toBe(LINK.link);
  });

  it('link dibuang begitu dialog ditutup', async () => {
    openProfile({ accountStatus: 'PENDING_ACTIVATION', linked: false });
    mockLink();
    const dialog = await openLinkDialog('Buat link aktivasi');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Buat link' }));
    await within(dialog).findByRole('img', { name: 'QR link aktivasi' });

    await userEvent.keyboard('{Escape}');
    await openLinkDialog('Buat link aktivasi');

    expect(screen.queryByRole('img', { name: 'QR link aktivasi' })).toBeNull();
    expect(document.body.textContent).not.toContain('kode-rahasia');
  });

  it('memberi tahu begitu driver membuka link itu', async () => {
    const profile = openProfile({ accountStatus: 'PENDING_ACTIVATION', linked: false });
    mockLink();
    const dialog = await openLinkDialog('Buat link aktivasi');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Buat link' }));
    await within(dialog).findByRole('img', { name: 'QR link aktivasi' });

    profile.change({ accountStatus: 'LINKED', linked: true });
    sockets.at(-1)!.receive('driver.updated', { driverId: 'd-wayan' });

    expect(await within(dialog).findByText(/Driver sudah tertaut/)).toBeInTheDocument();
  });

  it('menampilkan penolakan bila bot tidak terjangkau', async () => {
    openProfile({ accountStatus: 'PENDING_ACTIVATION', linked: false });
    server.use(
      http.post(apiUrl('/drivers/d-wayan/activation-link'), () =>
        apiError(503, 'BOT_UNAVAILABLE', 'Bot Telegram tidak terjangkau'),
      ),
    );
    const dialog = await openLinkDialog('Buat link aktivasi');

    await userEvent.click(within(dialog).getByRole('button', { name: 'Buat link' }));

    expect(await screen.findByText('Bot Telegram tidak terjangkau')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('menyebut link yang masih berlaku', async () => {
    openProfile({
      accountStatus: 'PENDING_ACTIVATION',
      linked: false,
      activationExpiresAt: LINK.expiresAt,
    });

    expect(
      await screen.findByText('Ada link aktivasi yang berlaku sampai 8 Des 2026, 10.30'),
    ).toBeInTheDocument();
  });
});

describe('status akun', () => {
  it('mengaktifkan driver yang sudah tertaut', async () => {
    const profile = openProfile({ accountStatus: 'LINKED' });
    server.use(
      http.post(apiUrl('/drivers/d-wayan/activate'), () => {
        profile.change({ accountStatus: 'ACTIVE' });
        return HttpResponse.json({ data: driver() });
      }),
    );

    await userEvent.click(await screen.findByRole('button', { name: 'Aktifkan' }));

    await vi.waitFor(() => expect(screen.queryByRole('button', { name: 'Aktifkan' })).toBeNull());
  });

  it('menangguhkan hanya setelah konfirmasi', async () => {
    let suspended = false;
    openProfile();
    server.use(
      http.post(apiUrl('/drivers/d-wayan/suspend'), () => {
        suspended = true;
        return HttpResponse.json({ data: driver() });
      }),
    );

    await userEvent.click(await screen.findByRole('button', { name: 'Tangguhkan' }));
    expect(suspended).toBe(false);
    await userEvent.click(await screen.findByRole('button', { name: 'Ya, tangguhkan' }));

    await vi.waitFor(() => expect(suspended).toBe(true));
  });

  it('driver yang sedang mengantar tidak bisa ditangguhkan atau dilepas', async () => {
    openProfile({ workStatus: 'BUSY' });

    expect(await screen.findByRole('button', { name: 'Tangguhkan' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Buat ulang link' })).toBeDisabled();
    expect(screen.getByText(/sedang mengantar order/)).toBeInTheDocument();
  });

  it('ADMIN tidak melihat aksi akun', async () => {
    openProfile({}, adminUser);

    await screen.findByRole('heading', { name: 'Wayan' });

    expect(screen.queryByRole('button', { name: 'Tangguhkan' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Buat ulang link' })).toBeNull();
  });
});
