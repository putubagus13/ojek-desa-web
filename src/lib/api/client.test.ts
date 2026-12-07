import { http, HttpResponse } from 'msw';
import { apiUrl, server } from '@/test/server';
import { useElevationStore } from '@/stores/elevation.store';
import { useSessionStore } from '@/stores/session.store';
import { apiClient } from './client';
import { ELEVATION_HEADER } from './constants';

const fail = (status: number, code: string): Response =>
  HttpResponse.json({ error: { code, message: `Pesan ${code}` } }, { status });

/** Endpoint yang hanya menerima token `baru`, seperti backend setelah access token lama habis. */
const protectedOrders = http.get(apiUrl('/orders'), ({ request }) =>
  request.headers.get('authorization') === 'Bearer baru'
    ? HttpResponse.json({ data: [] })
    : fail(401, 'UNAUTHORIZED'),
);

function countingRefresh(response: () => Response): { calls: () => number } {
  let calls = 0;
  server.use(
    http.post(apiUrl('/auth/refresh'), () => {
      calls += 1;
      return response();
    }),
  );
  return { calls: () => calls };
}
const newToken = (): Response => HttpResponse.json({ data: { accessToken: 'baru' } });

function captureHeaders(): { last: () => Headers | undefined } {
  let headers: Headers | undefined;
  server.use(
    http.post(apiUrl('/orders/1/assign'), ({ request }) => {
      headers = request.headers;
      return HttpResponse.json({ data: null });
    }),
  );
  return { last: () => headers };
}

const signedIn = (token = 'lama'): void => useSessionStore.getState().setAccessToken(token);
const minutesFromNow = (minutes: number): Date => new Date(Date.now() + minutes * 60_000);

describe('apiClient: header', () => {
  it('mengirim access token bila ada, dan tidak bila belum login', async () => {
    const seen = captureHeaders();
    await apiClient.post('/orders/1/assign');
    expect(seen.last()?.has('authorization')).toBe(false);

    signedIn('abc');
    await apiClient.post('/orders/1/assign');

    expect(seen.last()?.get('authorization')).toBe('Bearer abc');
  });

  it('token Kunci hanya ikut pada permintaan bertanda elevated dan selama masih berlaku', async () => {
    const seen = captureHeaders();
    useElevationStore.getState().open('kunci', minutesFromNow(5));

    await apiClient.post('/orders/1/assign');
    expect(seen.last()?.has(ELEVATION_HEADER)).toBe(false);

    await apiClient.post('/orders/1/assign', {}, { elevated: true });
    expect(seen.last()?.get(ELEVATION_HEADER)).toBe('kunci');

    useElevationStore.getState().open('kunci', minutesFromNow(-1));
    await apiClient.post('/orders/1/assign', {}, { elevated: true });
    expect(seen.last()?.has(ELEVATION_HEADER)).toBe(false);
  });
});

describe('apiClient: refresh access token', () => {
  it('401 UNAUTHORIZED: refresh lalu mengulang permintaan dengan token baru', async () => {
    signedIn();
    server.use(protectedOrders);
    const refresh = countingRefresh(newToken);

    const response = await apiClient.get('/orders');

    expect(response.data).toEqual({ data: [] });
    expect(refresh.calls()).toBe(1);
    expect(useSessionStore.getState().accessToken).toBe('baru');
  });

  it('banyak permintaan serentak berbagi satu refresh', async () => {
    signedIn();
    server.use(protectedOrders);
    const refresh = countingRefresh(newToken);

    await Promise.all([
      apiClient.get('/orders'),
      apiClient.get('/orders'),
      apiClient.get('/orders'),
    ]);

    expect(refresh.calls()).toBe(1);
  });

  it('refresh ditolak server: sesi dan Kunci dibersihkan', async () => {
    signedIn();
    useElevationStore.getState().open('kunci', minutesFromNow(5));
    server.use(protectedOrders);
    countingRefresh(() => fail(401, 'REFRESH_TOKEN_INVALID'));

    await expect(apiClient.get('/orders')).rejects.toMatchObject({ code: 'REFRESH_TOKEN_INVALID' });

    expect(useSessionStore.getState().accessToken).toBeNull();
    expect(useElevationStore.getState().token).toBeNull();
  });

  it('refresh gagal karena jaringan: sesi dipertahankan', async () => {
    signedIn();
    server.use(protectedOrders);
    countingRefresh(() => HttpResponse.error());

    await expect(apiClient.get('/orders')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });

    expect(useSessionStore.getState().accessToken).toBe('lama');
  });

  it('hanya mengulang sekali bila tetap 401 setelah refresh', async () => {
    signedIn();
    server.use(http.get(apiUrl('/orders'), () => fail(401, 'UNAUTHORIZED')));
    const refresh = countingRefresh(newToken);

    await expect(apiClient.get('/orders')).rejects.toMatchObject({ code: 'UNAUTHORIZED' });

    expect(refresh.calls()).toBe(1);
  });

  it('401 INVALID_CREDENTIALS tidak memicu refresh maupun pengulangan', async () => {
    signedIn();
    let attempts = 0;
    server.use(
      http.put(apiUrl('/auth/dispatch-key'), () => {
        attempts += 1;
        return fail(401, 'INVALID_CREDENTIALS');
      }),
    );

    await expect(apiClient.put('/auth/dispatch-key', {})).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    });

    expect(attempts).toBe(1);
    expect(useSessionStore.getState().accessToken).toBe('lama');
  });

  it('memakai Web Locks bila browser menyediakannya, supaya antar tab tidak balapan', async () => {
    const request = vi.fn((_name: string, task: () => Promise<void>) => task());
    vi.stubGlobal('navigator', { ...navigator, locks: { request } });
    signedIn();
    server.use(protectedOrders);
    countingRefresh(newToken);

    await apiClient.get('/orders');

    expect(request).toHaveBeenCalledWith('ojek-desa:refresh', expect.any(Function));
    vi.unstubAllGlobals();
  });
});

describe('apiClient: bentuk galat', () => {
  it('meneruskan code, message, status, dan details dari backend', async () => {
    server.use(
      http.get(apiUrl('/orders'), () =>
        HttpResponse.json(
          { error: { code: 'VALIDATION_ERROR', message: 'Salah', details: [{ path: 'q' }] } },
          { status: 400 },
        ),
      ),
    );

    await expect(apiClient.get('/orders')).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      message: 'Salah',
      status: 400,
      details: [{ path: 'q' }],
    });
  });

  it.each([
    [
      'bukan envelope',
      () => new HttpResponse('<html>502</html>', { status: 502 }),
      'UNKNOWN_ERROR',
    ],
    ['jaringan putus', () => HttpResponse.error(), 'NETWORK_ERROR'],
  ])('%s menjadi %s', async (_label, respond, code) => {
    server.use(http.get(apiUrl('/orders'), respond));

    await expect(apiClient.get('/orders')).rejects.toMatchObject({ code });
  });
});
