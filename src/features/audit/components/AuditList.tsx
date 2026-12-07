import { useState } from 'react';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { Pagination } from '@/components/shared/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { useTimeZone } from '@/features/settings/hooks';
import { toApiError } from '@/lib/api/errors';
import type { Actor } from '../api';
import type { AuditFilter } from '../audit.rules';
import { useActors, useAuditLogs } from '../hooks';
import { auditColumns } from './audit-columns';
import { AuditFilters } from './AuditFilters';

const NO_FILTER: AuditFilter = { userId: '', entity: '', from: '', to: '' };

function actorNames(actors: Actor[] | undefined) {
  return (userId: string | null): string => {
    if (userId === null) return 'Tanpa akun';
    if (!actors) return '…';
    return actors.find((actor) => actor.id === userId)?.name ?? 'Akun tidak dikenal';
  };
}

export function AuditList() {
  const [{ filter, page }, setView] = useState({ filter: NO_FILTER, page: 1 });
  const timeZone = useTimeZone();
  const logs = useAuditLogs(filter, page, timeZone.data);
  const actors = useActors();
  const failed = logs.error ?? timeZone.error;
  const retry = () => void Promise.all([logs.refetch(), timeZone.refetch()]);
  // Saringan baru selalu mulai dari halaman pertama.
  const change = (changes: Partial<AuditFilter>) =>
    setView({ filter: { ...filter, ...changes }, page: 1 });

  return (
    <>
      <AuditFilters filter={filter} actors={actors.data ?? []} onChange={change} />
      {failed && <ErrorState message={toApiError(failed).message} onRetry={retry} />}
      {!failed && (!logs.data || !timeZone.data) && <Skeleton className="h-48 w-full" />}
      {!failed && logs.data && timeZone.data && (
        <>
          <DataTable
            columns={auditColumns(timeZone.data, actorNames(actors.data))}
            data={logs.data.data}
            emptyMessage="Tidak ada catatan untuk saringan ini."
          />
          <Pagination
            page={page}
            totalPages={logs.data.meta.totalPages}
            onChange={(next) => setView({ filter, page: next })}
          />
        </>
      )}
    </>
  );
}
