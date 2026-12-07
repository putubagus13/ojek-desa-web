import { Link, useParams } from 'react-router';
import { ErrorState } from '@/components/shared/ErrorState';
import { Page } from '@/components/shared/Page';
import { buttonVariants } from '@/components/ui/button-variants';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUser } from '@/features/auth/hooks';
import { DriverOrderHistory } from '@/features/orders/components/DriverOrderHistory';
import { toApiError } from '@/lib/api/errors';
import { cn } from '@/lib/utils';
import type { Driver } from '../api';
import { AccountPanel } from '../components/AccountPanel';
import { DriverHeader } from '../components/DriverHeader';
import { DriverSummary } from '../components/DriverSummary';
import { useDriver } from '../hooks';

function DriverProfile({ driver }: { driver: Driver }) {
  const { role } = useCurrentUser();
  const isOwner = role === 'OWNER';

  return (
    <>
      <DriverHeader driver={driver} canEdit={isOwner} />
      <div className={cn('grid gap-6', isOwner && 'lg:grid-cols-2')}>
        <DriverSummary driver={driver} canEdit={isOwner} />
        {isOwner && <AccountPanel driver={driver} />}
      </div>
      <DriverOrderHistory driverId={driver.id} />
    </>
  );
}

export function DriverProfilePage() {
  const { id = '' } = useParams();
  const driver = useDriver(id);
  const back = (
    <Link to="/drivers/manage" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
      Semua driver
    </Link>
  );

  return (
    <Page title={driver.data?.name ?? 'Profil driver'} actions={back}>
      {driver.isError && !driver.data && (
        <ErrorState
          message={toApiError(driver.error).message}
          onRetry={() => void driver.refetch()}
        />
      )}
      {driver.isPending && <Skeleton className="h-40 w-full" />}
      {driver.data && <DriverProfile driver={driver.data} />}
    </Page>
  );
}
