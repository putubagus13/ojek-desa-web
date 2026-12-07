import { useState } from 'react';
import { ErrorState } from '@/components/shared/ErrorState';
import { Pagination } from '@/components/shared/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { useTimeZone } from '@/features/settings/hooks';
import { toApiError } from '@/lib/api/errors';
import { PAGE_SIZE } from '@/lib/constants';
import { useDriverOrders } from '../hooks';
import { DriverOrderRows } from './DriverOrderRows';

export function DriverOrderHistory({ driverId }: { driverId: string }) {
  const [page, setPage] = useState(1);
  const orders = useDriverOrders(driverId, page);
  const timeZone = useTimeZone();

  return (
    <section aria-label="Riwayat order" className="flex flex-col gap-2">
      <h2 className="font-semibold">Riwayat order</h2>
      {orders.isError && !orders.data && (
        <ErrorState
          message={toApiError(orders.error).message}
          onRetry={() => void orders.refetch()}
        />
      )}
      {orders.isPending && <Skeleton className="h-20 w-full" />}
      {orders.data && timeZone.data && (
        <DriverOrderRows orders={orders.data.items} timeZone={timeZone.data} />
      )}
      <Pagination
        page={page}
        totalPages={Math.ceil((orders.data?.total ?? 0) / PAGE_SIZE)}
        onChange={setPage}
      />
    </section>
  );
}
