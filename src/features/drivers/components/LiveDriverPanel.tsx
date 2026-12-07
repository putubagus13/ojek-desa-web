import { useState } from 'react';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useNow } from '@/hooks/use-now';
import { toApiError } from '@/lib/api/errors';
import { CLOCK_TICK_MS } from '@/lib/constants';
import type { LiveDriver } from '../api';
import { countByStatus, filterDrivers, zoneOptions, type DriverFilter } from '../driver.rules';
import { useLiveDrivers } from '../hooks';
import { DriverStatusSummary } from './DriverStatusSummary';
import { DriverZoneFilter } from './DriverZoneFilter';
import { liveDriverColumns } from './live-driver-columns';

function LiveDriverBoard({ drivers }: { drivers: LiveDriver[] }) {
  const now = useNow(CLOCK_TICK_MS);
  const [filter, setFilter] = useState<DriverFilter>({ status: '', zoneId: '' });
  const inZone = filterDrivers(drivers, { ...filter, status: '' });

  return (
    <>
      <DriverStatusSummary
        counts={countByStatus(inZone)}
        selected={filter.status}
        onSelect={(status) => setFilter({ ...filter, status })}
      />
      <DriverZoneFilter
        zoneId={filter.zoneId}
        zones={zoneOptions(drivers)}
        onChange={(zoneId) => setFilter({ ...filter, zoneId })}
      />
      <DataTable
        columns={liveDriverColumns(now)}
        data={filterDrivers(drivers, filter)}
        emptyMessage="Tidak ada driver yang cocok."
      />
    </>
  );
}

export function LiveDriverPanel() {
  const drivers = useLiveDrivers();

  if (drivers.isError && !drivers.data) {
    const { message } = toApiError(drivers.error);
    return <ErrorState message={message} onRetry={() => void drivers.refetch()} />;
  }
  if (!drivers.data) return <Skeleton className="h-32 w-full" />;
  return <LiveDriverBoard drivers={drivers.data} />;
}
