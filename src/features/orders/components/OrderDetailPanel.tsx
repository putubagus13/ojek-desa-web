import { useNavigate, useParams } from 'react-router';
import { ErrorState } from '@/components/shared/ErrorState';
import { Sheet } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { toApiError } from '@/lib/api/errors';
import { useOrder } from '../hooks';
import { formatOrderNumber } from '../order.rules';
import { OrderMessages } from './OrderMessages';

export function OrderDetailPanel() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const order = useOrder(id);
  const title = order.data ? `Order ${formatOrderNumber(order.data.dailyNumber)}` : 'Order';

  return (
    <Sheet title={title} onClose={() => void navigate('/')}>
      {order.isError && (
        <ErrorState
          message={toApiError(order.error).message}
          onRetry={() => void order.refetch()}
        />
      )}
      {order.isPending && <Skeleton className="h-48 w-full" />}
      {order.data && <OrderMessages orderId={id} />}
    </Sheet>
  );
}
