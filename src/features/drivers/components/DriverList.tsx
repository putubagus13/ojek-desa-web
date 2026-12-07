import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { Pagination } from '@/components/shared/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { toApiError } from '@/lib/api/errors';
import type { AccountFilter } from '../api';
import { useDrivers } from '../hooks';
import { driverAccountColumns } from './account-columns';

interface DriverListProps {
  filter: AccountFilter;
  onPageChange: (page: number) => void;
}

export function DriverList({ filter, onPageChange }: DriverListProps) {
  const drivers = useDrivers(filter);

  if (drivers.isError && !drivers.data) {
    const { message } = toApiError(drivers.error);
    return <ErrorState message={message} onRetry={() => void drivers.refetch()} />;
  }
  if (!drivers.data) return <Skeleton className="h-32 w-full" />;

  return (
    <>
      <DataTable
        columns={driverAccountColumns}
        data={drivers.data.data}
        emptyMessage="Tidak ada driver yang cocok."
      />
      <Pagination
        page={filter.page}
        totalPages={drivers.data.meta.totalPages}
        onChange={onPageChange}
      />
    </>
  );
}
