import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchActors, fetchAuditLogs } from './api';
import { auditParams, isReversed, type AuditFilter } from './audit.rules';

export function useAuditLogs(filter: AuditFilter, page: number, timeZone: string | undefined) {
  const params = timeZone && !isReversed(filter) ? auditParams(filter, timeZone) : null;
  return useQuery({
    queryKey: ['audit-logs', params, page],
    queryFn: () => fetchAuditLogs({ ...params, page }),
    enabled: params !== null,
    placeholderData: keepPreviousData,
  });
}

/** Akun untuk saringan dan untuk menerjemahkan `userId` menjadi nama. */
export function useActors() {
  return useQuery({ queryKey: ['users', 'actors'], queryFn: fetchActors });
}
