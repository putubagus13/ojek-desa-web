import { http, HttpResponse, type JsonBodyType } from 'msw';
import type { components } from '@/lib/api/schema';
import { dispatchMode } from './dispatch-mode';
import { pageOf } from './orders';
import { API_ORIGIN, apiUrl, server } from './server';

export type User = components['schemas']['MeResponseDto']['data']['user'];

export const ownerUser: User = {
  id: 'u-owner',
  username: 'owner',
  name: 'Pak Owner',
  role: 'OWNER',
  canManualDispatch: true,
};

export const adminUser: User = {
  id: 'u-sari',
  username: 'sari',
  name: 'Sari',
  role: 'ADMIN',
  canManualDispatch: false,
};

export const apiError = (
  status: number,
  code: string,
  message: string,
): HttpResponse<JsonBodyType> => HttpResponse.json({ error: { code, message } }, { status });

export const meOf = (user: User): components['schemas']['MeResponseDto']['data'] => ({
  user,
  activeShift: null,
  permissions: { canManualDispatch: user.canManualDispatch },
  dispatchKey: { set: false, lockedUntil: null },
});

/** Data yang diminta kerangka aplikasi di setiap halaman (bukan bagian yang sedang diuji). */
export function mockAppData(): void {
  server.use(
    http.get(`${API_ORIGIN}/health`, () => HttpResponse.json({ status: 'ok', details: {} })),
    http.get(apiUrl('/shifts/current'), () => HttpResponse.json({ data: null })),
    // Banner mode dispatch ada di setiap halaman OWNER dan ADMIN.
    http.get(apiUrl('/dispatch/mode'), () => HttpResponse.json({ data: dispatchMode() })),
    // Beranda (Papan Order) memuat order dan zona waktu.
    http.get(apiUrl('/orders'), () => pageOf([])),
    http.get(apiUrl('/settings'), () =>
      HttpResponse.json({ data: [{ key: 'app.timezone', value: 'Asia/Jakarta' }] }),
    ),
  );
}

/** Browser punya cookie refresh yang sah milik `user`. */
export function mockSignedIn(user: User): void {
  mockAppData();
  server.use(
    http.post(apiUrl('/auth/refresh'), () =>
      HttpResponse.json({ data: { accessToken: 'token-uji', expiresIn: 900 } }),
    ),
    http.get(apiUrl('/auth/me'), () => HttpResponse.json({ data: meOf(user) })),
  );
}

/** Browser tanpa sesi: refresh ditolak. */
export function mockAnonymous(): void {
  server.use(
    http.post(apiUrl('/auth/refresh'), () =>
      apiError(401, 'REFRESH_TOKEN_INVALID', 'Sesi tidak valid, silakan login kembali'),
    ),
  );
}
