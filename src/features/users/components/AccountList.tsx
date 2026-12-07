import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { Pagination } from '@/components/shared/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { toApiError } from '@/lib/api/errors';
import type { AccountFilter } from '../api';
import { useAccounts } from '../hooks';
import { accountColumns } from './account-columns';

interface AccountListProps {
  filter: AccountFilter;
  onPageChange: (page: number) => void;
}

export function AccountList({ filter, onPageChange }: AccountListProps) {
  const accounts = useAccounts(filter);

  if (accounts.isError) {
    const { message } = toApiError(accounts.error);
    return <ErrorState message={message} onRetry={() => void accounts.refetch()} />;
  }
  if (!accounts.data) return <Skeleton className="h-32 w-full" />;

  return (
    <>
      <DataTable
        columns={accountColumns}
        data={accounts.data.data}
        emptyMessage="Tidak ada akun yang cocok."
      />
      <Pagination
        page={filter.page}
        totalPages={accounts.data.meta.totalPages}
        onChange={onPageChange}
      />
    </>
  );
}
