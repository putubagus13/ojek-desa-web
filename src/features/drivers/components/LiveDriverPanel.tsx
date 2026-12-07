import { useState } from 'react';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useNow } from '@/hooks/use-now';
import { toApiError } from '@/lib/api/errors';
import { CLOCK_TICK_MS } from '@/lib/constants';
import { filterDrivers, zoneOptions, type DriverFilter } from '../driver.rules';
import { useLiveDrivers } from '../hooks';
import { DriverFilters } from './DriverFilters';
import { liveDriverColumns } from './live-driver-columns';

export function LiveDriverPanel() {
  const drivers = useLiveDrivers();
  const now = useNow(CLOCK_TICK_MS);
  const [filter, setFilter] = useState<DriverFilter>({ status: '', zoneId: '' });

  if (drivers.isError && !drivers.data) {
    const { message } = toApiError(drivers.error);
    return <ErrorState message={message} onRetry={() => void drivers.refetch()} />;
  }
  if (!drivers.data) return <Skeleton className="h-32 w-full" />;
  const ready = drivers.data.filter((driver) => driver.workStatus === 'READY').length;

  return (
    <>
      <p className="text-sm text-muted-foreground">
        {ready} siap dari {drivers.data.length} driver aktif
      </p>
      <DriverFilters filter={filter} zones={zoneOptions(drivers.data)} onChange={setFilter} />
      <DataTable
        columns={liveDriverColumns(now)}
        data={filterDrivers(drivers.data, filter)}
        emptyMessage="Tidak ada driver yang cocok."
      />
    </>
  );
}
