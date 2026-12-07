import { useState } from 'react';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { Pagination } from '@/components/shared/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { useTimeZone } from '@/features/settings/hooks';
import { toApiError } from '@/lib/api/errors';
import { useShiftHistory } from '../hooks';
import { shiftColumns } from './shift-columns';

export function ShiftHistory() {
  const [page, setPage] = useState(1);
  const history = useShiftHistory(page);
  const timeZone = useTimeZone();
  const failed = history.error ?? timeZone.error;

  if (failed) {
    const retry = () => void Promise.all([history.refetch(), timeZone.refetch()]);
    return <ErrorState message={toApiError(failed).message} onRetry={retry} />;
  }
  if (!history.data || !timeZone.data) return <Skeleton className="h-32 w-full" />;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-semibold">Riwayat</h2>
      <DataTable
        columns={shiftColumns(timeZone.data)}
        data={history.data.data}
        emptyMessage="Belum ada riwayat shift."
      />
      <Pagination page={page} totalPages={history.data.meta.totalPages} onChange={setPage} />
    </section>
  );
}
