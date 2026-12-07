import { useQuery } from '@tanstack/react-query';
import { useTimeZone } from '@/features/settings/hooks';
import { BOARD_PAGE_SIZE, BOARD_POLL_MS } from '@/lib/constants';
import { fetchOrders } from './api';
import { ACTIVE_STATUSES, FINISHED_STATUSES, todayIn } from './order.rules';

export const ORDERS_KEY = ['orders'] as const;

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
