import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { fetchHealth } from './api';
import type { Health } from './schemas';

const HEALTH_REFRESH_MS = 30_000;

export function useHealth(): UseQueryResult<Health> {
  return useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
    refetchInterval: HEALTH_REFRESH_MS,
  });
}
