import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { adminUser, mockAnonymous, mockSignedIn } from '@/test/fixtures';
import { renderApp } from '@/test/render-app';
import { API_ORIGIN, server } from '@/test/server';

const healthy = {
  status: 'ok',
  details: {
    database: { status: 'up' },
    redis: { status: 'up' },
    telegram: { status: 'up', bot: 'healthy' },
  },
};

const mockHealth = (body: object, status = 200): void =>
  server.use(http.get(`${API_ORIGIN}/health`, () => HttpResponse.json(body, { status })));

const rowOf = async (name: string): Promise<HTMLElement> => {
  const label = await screen.findByText(name);
  return label.closest('li') as HTMLElement;
};

describe('rute', () => {
  beforeEach(() => mockSignedIn(adminUser));

  it('beranda menampilkan Papan Order dan status tiap dependensi', async () => {
    mockHealth(healthy);

    renderApp('/');

    expect(await screen.findByRole('heading', { name: 'Papan Order' })).toBeInTheDocument();
    expect(await rowOf('Database')).toHaveTextContent('Aktif');
    expect(await rowOf('Redis')).toHaveTextContent('Aktif');
    expect(await rowOf('Bot Telegram')).toHaveTextContent('Sehat');
  });

  it('/login menampilkan halaman masuk', async () => {
    mockAnonymous();

    renderApp('/login');

    expect(await screen.findByRole('heading', { name: 'Masuk' })).toBeInTheDocument();
  });

  it('alamat tak dikenal menampilkan 404 dengan tautan kembali', async () => {
    mockHealth(healthy);
    renderApp('/tidak-ada');

    await userEvent.click(screen.getByRole('link', { name: 'Kembali ke beranda' }));

    expect(await screen.findByRole('heading', { name: 'Papan Order' })).toBeInTheDocument();
  });
});

describe('kartu Status API', () => {
  beforeEach(() => mockSignedIn(adminUser));

  it('503 tetap menampilkan dependensi mana yang mati', async () => {
    mockHealth(
      { status: 'error', details: { database: { status: 'down' }, redis: { status: 'up' } } },
      503,
    );

    renderApp('/');

    expect(await rowOf('Database')).toHaveTextContent('Mati');
    expect(await rowOf('Redis')).toHaveTextContent('Aktif');
  });

  it('bot bermasalah ditandai walau layanannya masih up', async () => {
    mockHealth({ status: 'ok', details: { telegram: { status: 'up', bot: 'degraded' } } });

    renderApp('/');

    expect(await rowOf('Bot Telegram')).toHaveTextContent('Bermasalah');
  });

  it('server tidak terjangkau: pesan jelas dan tombol coba lagi memuat ulang', async () => {
    let reachable = false;
    server.use(
      http.get(`${API_ORIGIN}/health`, () =>
        reachable ? HttpResponse.json(healthy) : HttpResponse.error(),
      ),
    );
    renderApp('/');
    const alert = await screen.findByRole('alert', {}, { timeout: 8_000 });
    expect(alert).toHaveTextContent('Tidak bisa menghubungi server');

    reachable = true;
    await userEvent.click(screen.getByRole('button', { name: 'Coba lagi' }));

    expect(await rowOf('Database')).toHaveTextContent('Aktif');
  }, 15_000);
});
