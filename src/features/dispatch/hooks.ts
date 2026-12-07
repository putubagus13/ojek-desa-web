import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DRIVERS_KEY } from '@/features/drivers/hooks';
import { ORDERS_KEY } from '@/features/orders/hooks';
import { fetchCandidates, sendToDriver } from './api';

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
