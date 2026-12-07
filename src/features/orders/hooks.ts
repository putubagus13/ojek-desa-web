import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCurrentUser } from '@/features/auth/hooks';
import { useTimeZone } from '@/features/settings/hooks';
import { useCurrentShift } from '@/features/shifts/hooks';
import { BOARD_PAGE_SIZE, BOARD_POLL_MS, PAGE_SIZE } from '@/lib/constants';
import {
  cancelOrder,
  confirmOrder,
  createOrder,
  fetchOrder,
  fetchOrderEvents,
  fetchOrderMessages,
  fetchOrders,
  markPrepaid,
  rateOrder,
  updateOrder,
} from './api';
import { ACTIVE_STATUSES, FINISHED_STATUSES, todayIn } from './order.rules';

export const ORDERS_KEY = ['orders'] as const;
const CUSTOMER_HISTORY_SIZE = 6;

/** Semua order aktif, ditambah order hari ini yang sudah selesai atau batal. */
export function useBoardOrders() {
  const timeZone = useTimeZone();
  const active = useQuery({
    queryKey: [...ORDERS_KEY, 'board', 'active'],
    queryFn: () => fetchOrders({ status: ACTIVE_STATUSES.join(','), pageSize: BOARD_PAGE_SIZE }),
    refetchInterval: BOARD_POLL_MS,
  });
  const date = timeZone.data ? todayIn(timeZone.data, new Date()) : undefined;
  const finished = useQuery({
    queryKey: [...ORDERS_KEY, 'board', 'finished', date],
    queryFn: () =>
      fetchOrders({ status: FINISHED_STATUSES.join(','), date, pageSize: BOARD_PAGE_SIZE }),
    enabled: date !== undefined,
    refetchInterval: BOARD_POLL_MS,
  });

  const pages = [active.data, finished.data];
  return {
    orders: pages.flatMap((page) => page?.items ?? []),
    truncated: pages.some((page) => page !== undefined && page.total > page.items.length),
    isPending: active.isPending,
    error: active.error ?? finished.error ?? timeZone.error,
    retry: () => void Promise.all([timeZone.refetch(), active.refetch(), finished.refetch()]),
    timeZone: timeZone.data,
  };
}

export const orderQuery = (id: string) => ({
  queryKey: [...ORDERS_KEY, 'detail', id],
  queryFn: () => fetchOrder(id),
});

export function useOrder(id: string) {
  return useQuery(orderQuery(id));
}

export function useOrderMessages(id: string) {
  return useQuery({
    queryKey: [...ORDERS_KEY, 'messages', id],
    queryFn: () => fetchOrderMessages(id),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ORDERS_KEY }),
  });
}

/** OWNER selalu boleh; ADMIN hanya saat shiftnya berjalan (ditegakkan backend). */
export function useCanWriteOrders(): boolean | undefined {
  const user = useCurrentUser();
  const shift = useCurrentShift();
  if (user.role === 'OWNER') return true;
  if (shift.isPending) return undefined;
  return shift.data?.userId === user.id;
}

export function useOrderEvents(id: string) {
  return useQuery({
    queryKey: [...ORDERS_KEY, 'events', id],
    queryFn: () => fetchOrderEvents(id),
  });
}

/** Order yang dipegang satu driver, terbaru dulu. */
export function useDriverOrders(driverId: string, page: number) {
  return useQuery({
    queryKey: [...ORDERS_KEY, 'driver', driverId, page],
    queryFn: () => fetchOrders({ driverId, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });
}

/** Order lain milik satu customer (FR-CUS-04), terbaru dulu. */
export function useCustomerOrders(customerId: string) {
  return useQuery({
    queryKey: [...ORDERS_KEY, 'customer', customerId],
    queryFn: () => fetchOrders({ customerId, pageSize: CUSTOMER_HISTORY_SIZE }),
  });
}

/** Dimuat ulang juga saat gagal: penolakan biasanya berarti admin lain lebih dulu bertindak. */
function useOrderAction<Input>(mutationFn: (input: Input) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ORDERS_KEY }),
  });
}

export const useConfirmOrder = () => useOrderAction(confirmOrder);
export const useMarkPrepaid = () => useOrderAction(markPrepaid);
export const useCancelOrder = () => useOrderAction(cancelOrder);
export const useUpdateOrder = () => useOrderAction(updateOrder);
export const useRateOrder = () => useOrderAction(rateOrder);
