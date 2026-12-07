import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUser } from '@/features/auth/hooks';
import { useTimeZone } from '@/features/settings/hooks';
import { toApiError } from '@/lib/api/errors';
import { formatDateTime } from '@/lib/format';
import { useCurrentShift } from '../hooks';
import { AdminShiftControls } from './AdminShiftControls';
import { OwnerShiftControls } from './OwnerShiftControls';

function ShiftControls() {
  const user = useCurrentUser();
  const current = useCurrentShift();
  const { data: timeZone } = useTimeZone();

  if (current.isPending) return <Skeleton className="h-9 w-48" />;
  if (current.isError) {
    const { message } = toApiError(current.error);
    return <ErrorState message={message} onRetry={() => void current.refetch()} />;
  }
  const shift = current.data;
  const startedAt = shift && timeZone ? formatDateTime(shift.startedAt, timeZone) : null;
  if (user.role === 'ADMIN') {
    return <AdminShiftControls current={shift} userId={user.id} startedAt={startedAt} />;
  }
  return <OwnerShiftControls current={shift} startedAt={startedAt} />;
}

export function ShiftStatusCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Shift sekarang</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <ShiftControls />
      </CardContent>
    </Card>
  );
}
