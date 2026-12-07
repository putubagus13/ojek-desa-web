import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { useSessionStore } from '@/stores/session.store';
import {
  adminUser,
  apiError,
  meOf,
  mockAnonymous,
  mockAppData,
  mockSignedIn,
  ownerUser,
} from '@/test/fixtures';
import { renderApp } from '@/test/render-app';
import { apiUrl, server } from '@/test/server';
import { SESSION_CHANNEL } from './session-channel';

const heading = (name: string): Promise<HTMLElement> => screen.findByRole('heading', { name });

/** Browser tanpa sesi yang bisa masuk sebagai Sari; mengembalikan badan permintaan login. */
function mockLoginFlow(): unknown[] {
  const bodies: unknown[] = [];
  mockAppData();
  mockAnonymous();
  server.use(
    http.post(apiUrl('/auth/login'), async ({ request }) => {
      bodies.push(await request.json());
      return HttpResponse.json({
        data: { accessToken: 'token-uji', expiresIn: 900, user: adminUser },
      });
    }),
    http.get(apiUrl('/auth/me'), () => HttpResponse.json({ data: meOf(adminUser) })),
  );
  return bodies;
}

async function submitLogin(username: string, password: string): Promise<void> {
  await userEvent.type(await screen.findByLabelText('Username'), username);
  await userEvent.type(screen.getByLabelText('Password'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Masuk' }));
}

/** Menunggu satu pengumuman perubahan sesi, seperti yang didengar tab lain. */
function nextAnnouncement(): Promise<unknown> {
  const otherTab = new BroadcastChannel(SESSION_CHANNEL);
  return new Promise((resolve) => {
    otherTab.onmessage = (event) => {
      otherTab.close();
      resolve(event.data);
    };
  });
}

describe('pemulihan sesi', () => {
  it('tanpa sesi, halaman terlindung mengarah ke halaman masuk', async () => {
    mockAnonymous();

    renderApp('/');

    expect(await heading('Masuk')).toBeInTheDocument();
  });

  it('cookie yang masih berlaku memulihkan sesi setelah halaman dimuat ulang', async () => {
    mockSignedIn(adminUser);

    renderApp('/');

    expect(await heading('Papan Order')).toBeInTheDocument();
    expect(screen.getByText('Sari')).toBeInTheDocument();
  });

  it('server tidak terjangkau tidak dianggap keluar, dan bisa dicoba lagi', async () => {
    let reachable = false;
    mockSignedIn(adminUser);
    server.use(
      http.post(apiUrl('/auth/refresh'), () =>
        reachable
          ? HttpResponse.json({ data: { accessToken: 'token-uji', expiresIn: 900 } })
          : HttpResponse.error(),
      ),
    );
    renderApp('/');
    const alert = await screen.findByRole('alert', {}, { timeout: 8_000 });
    expect(alert).toHaveTextContent('Tidak bisa menghubungi server');
    expect(screen.queryByRole('heading', { name: 'Masuk' })).not.toBeInTheDocument();

    reachable = true;
    await userEvent.click(screen.getByRole('button', { name: 'Coba lagi' }));

    expect(await heading('Papan Order')).toBeInTheDocument();
  }, 15_000);

  it('sesi yang ditolak di tengah pemakaian mengembalikan ke halaman masuk', async () => {
    mockSignedIn(adminUser);
    renderApp('/');
    await heading('Papan Order');
    mockAnonymous();

    act(() => useSessionStore.getState().clear());

    expect(await heading('Masuk')).toBeInTheDocument();
  });
});

describe('masuk', () => {
  it('mengirim username dan password lalu membuka aplikasi', async () => {
    const bodies = mockLoginFlow();
    renderApp('/login');

    await submitLogin('sari', 'rahasia-panjang');

    expect(await heading('Papan Order')).toBeInTheDocument();
    expect(bodies).toEqual([{ username: 'sari', password: 'rahasia-panjang' }]);
  });

  it('kembali ke halaman yang diminta sebelum diminta masuk', async () => {
    mockLoginFlow();
    server.use(
      http.get(apiUrl('/settings'), () =>
        HttpResponse.json({ data: [{ key: 'app.timezone', value: 'Asia/Jakarta' }] }),
      ),
      http.get(apiUrl('/shifts'), () =>
        HttpResponse.json({ data: [], meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 } }),
      ),
    );
    renderApp('/shifts');

    await submitLogin('sari', 'rahasia-panjang');

    expect(await heading('Shift')).toBeInTheDocument();
  });

  it('menampilkan pesan dari API saat ditolak', async () => {
    mockAnonymous();
    server.use(
      http.post(apiUrl('/auth/login'), () =>
        apiError(401, 'INVALID_CREDENTIALS', 'Username atau password salah'),
      ),
    );
    renderApp('/login');

    await submitLogin('sari', 'salah');

    expect(await screen.findByText('Username atau password salah')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Masuk' })).toBeInTheDocument();
  });

  it('isian kosong ditolak di formulir tanpa memanggil API', async () => {
    const bodies = mockLoginFlow();
    renderApp('/login');

    await userEvent.click(await screen.findByRole('button', { name: 'Masuk' }));

    expect(await screen.findByText('Username wajib diisi')).toBeInTheDocument();
    expect(screen.getByText('Password wajib diisi')).toBeInTheDocument();
    expect(bodies).toEqual([]);
  });

  it('yang sudah masuk tidak melihat formulir lagi', async () => {
    mockSignedIn(adminUser);

    renderApp('/login');

    expect(await heading('Papan Order')).toBeInTheDocument();
  });

  it('memberi tahu tab lain', async () => {
    mockLoginFlow();
    renderApp('/login');
    const announced = nextAnnouncement();

    await submitLogin('sari', 'rahasia-panjang');

    await expect(announced).resolves.toBe('changed');
  });
});

describe('keluar', () => {
  const clickLogout = async (): Promise<void> =>
    userEvent.click(await screen.findByRole('button', { name: 'Keluar' }));

  it('mencabut sesi di server, memberi tahu tab lain, dan kembali ke halaman masuk', async () => {
    let revoked = 0;
    mockSignedIn(adminUser);
    server.use(
      http.post(apiUrl('/auth/logout'), () => {
        revoked += 1;
        return HttpResponse.json({ data: null });
      }),
    );
    renderApp('/');
    await heading('Papan Order');
    const announced = nextAnnouncement();
    mockAnonymous();

    await clickLogout();

    expect(await heading('Masuk')).toBeInTheDocument();
    expect(revoked).toBe(1);
    expect(useSessionStore.getState().accessToken).toBeNull();
    await expect(announced).resolves.toBe('changed');
  });

  it('gagal karena jaringan tidak dianggap berhasil', async () => {
    mockSignedIn(adminUser);
    server.use(http.post(apiUrl('/auth/logout'), () => HttpResponse.error()));
    renderApp('/');
    await heading('Papan Order');

    await clickLogout();

    expect(await screen.findByText(/Belum keluar/)).toBeInTheDocument();
    expect(useSessionStore.getState().accessToken).toBe('token-uji');
    expect(screen.getByRole('heading', { name: 'Papan Order' })).toBeInTheDocument();
  });
});

describe('sinkronisasi antar tab', () => {
  it('tidak meminta data halaman dengan sesi yang sudah dibuang', async () => {
    const withoutToken: string[] = [];
    mockSignedIn(adminUser);
    renderApp('/');
    await screen.findByRole('link', { name: 'Belum mulai shift' });
    mockAnonymous();
    server.use(
      http.get(apiUrl('/shifts/current'), ({ request }) => {
        if (!request.headers.has('authorization')) withoutToken.push('/shifts/current');
        return HttpResponse.json({ data: null });
      }),
    );
    const otherTab = new BroadcastChannel(SESSION_CHANNEL);

    otherTab.postMessage('changed');

    await heading('Masuk');
    expect(withoutToken).toEqual([]);
    otherTab.close();
  });

  it('ganti akun di tab lain ikut berlaku di tab ini', async () => {
    mockSignedIn(adminUser);
    renderApp('/');
    expect(await screen.findByText('Sari')).toBeInTheDocument();
    server.use(http.get(apiUrl('/auth/me'), () => HttpResponse.json({ data: meOf(ownerUser) })));
    const otherTab = new BroadcastChannel(SESSION_CHANNEL);

    otherTab.postMessage('changed');

    expect(await screen.findByText('Pak Owner')).toBeInTheDocument();
    expect(screen.queryByText('Sari')).not.toBeInTheDocument();
    otherTab.close();
  });

  it('keluar di tab lain ikut mengeluarkan tab ini', async () => {
    mockSignedIn(adminUser);
    renderApp('/');
    await heading('Papan Order');
    mockAnonymous();
    const otherTab = new BroadcastChannel(SESSION_CHANNEL);

    otherTab.postMessage('changed');

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Masuk' })).toBeInTheDocument());
    otherTab.close();
  });
});
