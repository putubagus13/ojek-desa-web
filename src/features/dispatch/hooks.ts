import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DRIVERS_KEY } from '@/features/drivers/hooks';
import { ORDERS_KEY } from '@/features/orders/hooks';
import { BOARD_POLL_MS } from '@/lib/constants';
import { fetchCandidates, fetchDispatchMode, sendToDriver } from './api';

export const DISPATCH_KEY = ['dispatch'] as const;

/** Mode global dan kesehatan bot; dimuat berkala sebagai cadangan realtime. */
export function useDispatchMode() {
  return useQuery({
    queryKey: [...DISPATCH_KEY, 'mode'],
    queryFn: fetchDispatchMode,
    refetchInterval: BOARD_POLL_MS,
  });
}

/** Dimuat ulang juga saat gagal: server bisa sudah membatalkan ronde atau admin lain lebih dulu. */
export function useSendToDriver() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sendToDriver,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ORDERS_KEY }),
  });
}

/** Di bawah kunci driver, supaya perubahan status driver ikut memuat ulang daftarnya. */
export function useCandidates(orderId: string) {
  return useQuery({
    queryKey: [...DRIVERS_KEY, 'candidates', orderId],
    queryFn: () => fetchCandidates(orderId),
  });
}
