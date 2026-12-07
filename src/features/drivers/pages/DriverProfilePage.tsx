import { Link, useParams } from 'react-router';
import { ErrorState } from '@/components/shared/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUser } from '@/features/auth/hooks';
import { DriverOrderHistory } from '@/features/orders/components/DriverOrderHistory';
import { toApiError } from '@/lib/api/errors';
import type { Driver } from '../api';
import { AccountPanel } from '../components/AccountPanel';
import { DriverPhoto } from '../components/DriverPhoto';
import { DriverSummary } from '../components/DriverSummary';
import { PhotoActions } from '../components/PhotoActions';
import { useDriver } from '../hooks';

function DriverProfile({ driver }: { driver: Driver }) {
  const { role } = useCurrentUser();
  const isOwner = role === 'OWNER';
  const hasPhoto = driver.photoUrl !== null;

  return (
    <>
      <h1 className="text-xl font-semibold">{driver.name}</h1>
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex flex-col items-start gap-2">
          <DriverPhoto id={driver.id} name={driver.name} hasPhoto={hasPhoto} />
          {isOwner && <PhotoActions id={driver.id} hasPhoto={hasPhoto} />}
        </div>
        <DriverSummary driver={driver} canEdit={isOwner} />
      </div>
      {isOwner && <AccountPanel driver={driver} />}
      <DriverOrderHistory driverId={driver.id} />
    </>
  );
}

export function DriverProfilePage() {
  const { id = '' } = useParams();
  const driver = useDriver(id);

  return (
    <div className="flex flex-col gap-4">
      <Link to="/drivers/manage" className="text-sm text-muted-foreground underline">
        Semua driver
      </Link>
      {driver.isError && !driver.data && (
        <ErrorState
          message={toApiError(driver.error).message}
          onRetry={() => void driver.refetch()}
        />
      )}
      {driver.isPending && <Skeleton className="h-40 w-full" />}
      {driver.data && <DriverProfile driver={driver.data} />}
    </div>
  );
}
