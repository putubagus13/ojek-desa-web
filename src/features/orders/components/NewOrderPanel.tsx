import { useNavigate } from 'react-router';
import { ErrorState } from '@/components/shared/ErrorState';
import { Sheet } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { useTimeZone } from '@/features/settings/hooks';
import { toApiError } from '@/lib/api/errors';
import { OrderForm } from './OrderForm';

export function NewOrderPanel() {
  const navigate = useNavigate();
  const timeZone = useTimeZone();

  return (
    <Sheet title="Order baru" onClose={() => void navigate('/')}>
      {timeZone.isError && (
        <ErrorState
          message={toApiError(timeZone.error).message}
          onRetry={() => void timeZone.refetch()}
        />
      )}
      {timeZone.isPending && <Skeleton className="h-48 w-full" />}
      {timeZone.data && (
        <OrderForm
          timeZone={timeZone.data}
          onCreated={(id) => void navigate(`/orders/${id}`, { replace: true })}
        />
      )}
    </Sheet>
  );
}
