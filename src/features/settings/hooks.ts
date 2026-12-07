import { useQuery } from '@tanstack/react-query';
import { fetchTimeZone } from './api';

export function useTimeZone() {
  return useQuery({
    queryKey: ['settings', 'time-zone'],
    queryFn: fetchTimeZone,
    staleTime: Number.POSITIVE_INFINITY,
  });
}
