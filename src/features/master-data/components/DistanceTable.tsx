import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { toApiError } from '@/lib/api/errors';
import type { Landmark } from '../api';
import { buildDistanceRows } from '../distance.rules';
import { useDistances } from '../hooks';
import { distanceColumns } from './distance-columns';

export function DistanceTable({ origin, landmarks }: { origin: Landmark; landmarks: Landmark[] }) {
  const outbound = useDistances({ fromId: origin.id });
  const inbound = useDistances({ toId: origin.id });
  const failed = outbound.error ?? inbound.error;

  if (failed) {
    const retry = () => void Promise.all([outbound.refetch(), inbound.refetch()]);
    return <ErrorState message={toApiError(failed).message} onRetry={retry} />;
  }
  if (!outbound.data || !inbound.data) return <Skeleton className="h-24 w-full" />;

  return (
    <DataTable
      columns={distanceColumns(origin)}
      data={buildDistanceRows(origin.id, landmarks, outbound.data, inbound.data)}
      emptyMessage="Butuh minimal dua patokan."
    />
  );
}
