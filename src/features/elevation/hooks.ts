import { useMutation, useQueryClient } from '@tanstack/react-query';
import { SESSION_KEY } from '@/features/auth/hooks';
import { useNow } from '@/hooks/use-now';
import { COUNTDOWN_TICK_MS } from '@/lib/constants';
import { remainingTime } from '@/lib/format';
import { useElevationStore } from '@/stores/elevation.store';
import { setDispatchKey } from './api';

/** Sisa waktu kunci terbuka (`m:ss`); `null` bila terkunci. */
export function useElevationRemaining(): string | null {
  const expiresAt = useElevationStore((state) => state.expiresAt);
  const now = useNow(COUNTDOWN_TICK_MS);
  return expiresAt ? remainingTime(expiresAt.toISOString(), now) : null;
}

export function useSetDispatchKey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setDispatchKey,
    onSuccess: () => {
      // PIN baru membuat token lama tidak sah.
      useElevationStore.getState().clear();
      return queryClient.invalidateQueries({ queryKey: SESSION_KEY });
    },
  });
}
