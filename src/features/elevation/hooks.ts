import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { SESSION_KEY } from '@/features/auth/hooks';
import { DISPATCH_KEY } from '@/features/dispatch/hooks';
import { DRIVERS_KEY } from '@/features/drivers/hooks';
import { ORDERS_KEY } from '@/features/orders/hooks';
import { useNow } from '@/hooks/use-now';
import { toApiError } from '@/lib/api/errors';
import { COUNTDOWN_TICK_MS } from '@/lib/constants';
import { remainingTime } from '@/lib/format';
import { useElevationStore } from '@/stores/elevation.store';
import { elevate, setDispatchKey } from './api';

/** Token tidak sah lagi: buang, supaya PIN diminta ulang. */
const REJECTED_TOKEN = ['ELEVATION_REQUIRED', 'ELEVATION_INVALID', 'ELEVATION_EXPIRED'];
/** Yang bisa berubah oleh aksi manual atau oleh percobaan PIN. */
const AFFECTED = [ORDERS_KEY, DRIVERS_KEY, SESSION_KEY, DISPATCH_KEY];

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

interface ElevatedRun {
  /** `null` bila kunci sudah terbuka. */
  pin: string | null;
  reason: string;
}

/**
 * Membuka kunci bila perlu lalu menjalankan aksi. Pesan sukses ada di sini, bukan di formulir:
 * setelah data dimuat ulang tombol pembukanya sering sudah hilang beserta formulirnya.
 */
export function useElevatedAction(run: (reason: string) => Promise<void>, success: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ pin, reason }: ElevatedRun) => {
      if (pin) await elevate(pin);
      await run(reason);
    },
    onSuccess: () => {
      toast.success(success);
    },
    onError: (error) => {
      if (REJECTED_TOKEN.includes(toApiError(error).code)) useElevationStore.getState().clear();
    },
    onSettled: () =>
      Promise.all(AFFECTED.map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
  });
}
