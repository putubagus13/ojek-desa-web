import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ORDERS_KEY } from '@/features/orders/hooks';
import { sendToDriver } from './api';

/** Dimuat ulang juga saat gagal: server bisa sudah membatalkan ronde atau admin lain lebih dulu. */
export function useSendToDriver() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sendToDriver,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ORDERS_KEY }),
  });
}
