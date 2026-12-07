import axios from 'axios';
import { z } from 'zod';
import { env } from '@/lib/env';
import { useSessionStore } from '@/stores/session.store';
import { REQUEST_TIMEOUT_MS } from './constants';

const REFRESH_LOCK = 'ojek-desa:refresh';

const refreshResponseSchema = z.object({ data: z.object({ accessToken: z.string().min(1) }) });

let inFlight: Promise<void> | null = null;

async function requestNewToken(): Promise<void> {
  // Sengaja memakai axios polos: lewat `apiClient`, 401 di sini akan memicu refresh lagi.
  const response = await axios.post<unknown>(`${env.apiUrl}/api/v1/auth/refresh`, undefined, {
    withCredentials: true,
    timeout: REQUEST_TIMEOUT_MS,
  });
  const { data } = refreshResponseSchema.parse(response.data);
  useSessionStore.getState().setAccessToken(data.accessToken);
}

/**
 * Backend merotasi refresh token setiap dipakai, jadi dua tab yang me-refresh bersamaan membuat salah
 * satunya ditolak. Web Locks mengantrikannya: tab kedua jalan setelah cookie baru tersimpan.
 */
async function withTabLock(task: () => Promise<void>): Promise<void> {
  if (typeof navigator.locks === 'undefined') return task();
  await navigator.locks.request(REFRESH_LOCK, task);
}

/** Menukar cookie refresh dengan access token baru; banyak pemanggil serentak berbagi satu permintaan. */
export function refreshAccessToken(): Promise<void> {
  inFlight ??= withTabLock(requestNewToken).finally(() => {
    inFlight = null;
  });
  return inFlight;
}
