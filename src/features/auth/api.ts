import { apiClient } from '@/lib/api/client';
import { ApiError, toApiError } from '@/lib/api/errors';
import { refreshAccessToken } from '@/lib/api/refresh';
import type { components } from '@/lib/api/schema';
import { useSessionStore } from '@/stores/session.store';

type Schemas = components['schemas'];

export type Session = Schemas['MeResponseDto']['data'];
export type User = Session['user'];
export type Role = User['role'];

/** Setelah halaman dimuat ulang access token hilang dari memori; cookie refresh memulihkannya. */
export async function fetchSession(): Promise<Session> {
  if (!useSessionStore.getState().accessToken) await refreshAccessToken();
  const response = await apiClient.get<Schemas['MeResponseDto']>('/auth/me');
  return response.data.data;
}

export async function login(body: Schemas['LoginBodyDto']): Promise<void> {
  const response = await apiClient.post<Schemas['LoginResponseDto']>('/auth/login', body);
  useSessionStore.getState().setAccessToken(response.data.data.accessToken);
}

/**
 * Keluar hanya dianggap berhasil bila sesi di server memang sudah tidak ada. Bila server tidak
 * terjangkau, cookie refresh masih berlaku dan muat ulang akan memasukkan pengguna kembali.
 */
export async function logout(): Promise<void> {
  try {
    await apiClient.post('/auth/logout');
  } catch (error) {
    const failure = toApiError(error);
    if (failure.status === 401) return;
    throw new ApiError(failure.code, `Belum keluar. ${failure.message}`, failure.status);
  }
}
