import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { toApiError } from '@/lib/api/errors';
import { CreateZoneDialog } from '../components/CreateZoneDialog';
import { zoneColumns } from '../components/zone-columns';
import { useZones } from '../hooks';

function ZoneList() {
  const zones = useZones();

  if (zones.isError) {
    const { message } = toApiError(zones.error);
    return <ErrorState message={message} onRetry={() => void zones.refetch()} />;
  }
  if (!zones.data) return <Skeleton className="h-32 w-full" />;
  return (
    <DataTable columns={zoneColumns(zones.data)} data={zones.data} emptyMessage="Belum ada zona." />
  );
}

export function ZonesPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Zona</h1>
        <CreateZoneDialog />
      </div>
      <ZoneList />
    </div>
  );
}
