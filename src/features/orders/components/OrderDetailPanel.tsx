import { useNavigate, useParams } from 'react-router';
import { ErrorState } from '@/components/shared/ErrorState';
import { Sheet } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { useTimeZone } from '@/features/settings/hooks';
import { toApiError } from '@/lib/api/errors';
import { useOrder } from '../hooks';
import { formatOrderNumber } from '../order.rules';
import { OrderDetailBody } from './OrderDetailBody';

export function OrderDetailPanel() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const order = useOrder(id);
  const timeZone = useTimeZone();
  const title = order.data ? `Order ${formatOrderNumber(order.data.dailyNumber)}` : 'Order';
  const failed = order.error ?? timeZone.error;
  const retry = () => void Promise.all([order.refetch(), timeZone.refetch()]);

  return (
    <Sheet title={title} onClose={() => void navigate('/')}>
      {failed && <ErrorState message={toApiError(failed).message} onRetry={retry} />}
      {!failed && (!order.data || !timeZone.data) && <Skeleton className="h-48 w-full" />}
      {order.data && timeZone.data && (
        // Berpindah order dari riwayat customer memulai isian dari nol.
        <OrderDetailBody key={order.data.id} order={order.data} timeZone={timeZone.data} />
      )}
    </Sheet>
  );
}
