import { ErrorState } from '@/components/shared/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { toApiError } from '@/lib/api/errors';
import { useBoardOrders } from '../hooks';
import { groupByColumn } from '../order.rules';
import { OrderColumn } from './OrderColumn';

export function OrderBoard() {
  const board = useBoardOrders();

  if (board.error) {
    return <ErrorState message={toApiError(board.error).message} onRetry={board.retry} />;
  }
  if (board.isPending || !board.timeZone) return <Skeleton className="h-48 w-full" />;

  return (
    <>
      {board.truncated && (
        <p className="text-sm text-destructive">
          Tidak semua order ditampilkan. Selesaikan atau batalkan order lama.
        </p>
      )}
      {/* Di laptop tujuh kolom berdampingan; di HP ditumpuk. */}
      <div className="grid items-start gap-2 md:auto-cols-[minmax(10.5rem,1fr)] md:grid-flow-col md:overflow-x-auto">
        {groupByColumn(board.orders).map((column) => (
          <OrderColumn key={column.title} {...column} timeZone={board.timeZone as string} />
        ))}
      </div>
    </>
  );
}
