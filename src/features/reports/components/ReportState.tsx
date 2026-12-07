import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ErrorState } from '@/components/shared/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { toApiError } from '@/lib/api/errors';

interface ReportStateProps<Data> {
  query: UseQueryResult<Data>;
  children: (data: Data) => ReactNode;
}

/** Memuat, gagal, atau isi: sama untuk ketiga laporan. */
export function ReportState<Data>({ query, children }: ReportStateProps<Data>) {
  if (query.isError) {
    const { message } = toApiError(query.error);
    return <ErrorState message={message} onRetry={() => void query.refetch()} />;
  }
  if (query.data === undefined) return <Skeleton className="h-48 w-full" />;
  return children(query.data);
}
