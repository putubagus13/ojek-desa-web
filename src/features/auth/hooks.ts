import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useContext, useEffect } from 'react';
import { toApiError } from '@/lib/api/errors';
import { useElevationStore } from '@/stores/elevation.store';
import { useSessionStore } from '@/stores/session.store';
import { fetchSession, login, logout, type Session, type User } from './api';
import { CurrentUserContext } from './current-user';
import { announceSessionChange, onSessionChange } from './session-channel';

export const SESSION_KEY = ['auth', 'session'] as const;
const SESSION_STALE_MS = 60_000;

export type SessionStatus =
  | { state: 'loading' }
  | { state: 'anonymous' }
  | { state: 'unreachable'; message: string; retry: () => void }
  | { state: 'authenticated'; session: Session };

function clearCredentials(): void {
  useSessionStore.getState().clear();
  useElevationStore.getState().clear();
}

export function useSession(): SessionStatus {
  const hasToken = useSessionStore((state) => state.accessToken !== null);
  const query = useQuery({
    queryKey: SESSION_KEY,
    queryFn: fetchSession,
    staleTime: SESSION_STALE_MS,
    retryOnMount: false,
  });

  // Data lama tanpa token berarti sesinya sudah dicabut (keluar atau refresh ditolak).
  if (query.data) {
    return hasToken ? { state: 'authenticated', session: query.data } : { state: 'anonymous' };
  }
  if (query.isPending) return { state: 'loading' };
  const failure = toApiError(query.error);
  if (failure.status === 401) return { state: 'anonymous' };
  return { state: 'unreachable', message: failure.message, retry: () => void query.refetch() };
}

/** Pengguna yang sedang masuk; hanya untuk komponen di bawah `RequireSession`. */
export function useCurrentUser(): User {
  const user = useContext(CurrentUserContext);
  if (!user) throw new Error('useCurrentUser dipakai di luar RequireSession');
  return user;
}

/** OWNER, atau ADMIN yang diberi izin; aksinya sendiri tetap butuh Kunci Dispatch (PRD 4). */
export function useHasManualPermission(): boolean {
  const { role, canManualDispatch } = useCurrentUser();
  return role === 'OWNER' || (role === 'ADMIN' && canManualDispatch);
}

/** Apakah PIN sudah diatur dan apakah sedang terblokir. */
export function useDispatchKeyState() {
  return useQuery({
    queryKey: SESSION_KEY,
    queryFn: fetchSession,
    staleTime: SESSION_STALE_MS,
    select: (session) => session.dispatchKey,
  }).data;
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: async () => {
      announceSessionChange();
      // Membuang data akun sebelumnya, lalu memuat ulang sesi.
      await queryClient.resetQueries();
    },
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      clearCredentials();
      announceSessionChange();
    },
  });
}

/** Mengikuti masuk/keluar di tab lain, agar layar tidak menampilkan akun yang sudah diganti. */
export function useSessionSync(): void {
  const queryClient = useQueryClient();
  useEffect(
    () =>
      onSessionChange(() => {
        clearCredentials();
        // Data halaman dibuang tanpa dimuat ulang: belum ada token, dan halamannya segera dilepas
        // karena sesi kembali ke status memuat.
        queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== SESSION_KEY[0] });
        void queryClient.resetQueries({ queryKey: SESSION_KEY });
      }),
    [queryClient],
  );
}
