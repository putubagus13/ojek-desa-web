import { useQuery } from '@tanstack/react-query';
import { BOARD_POLL_MS } from '@/lib/constants';
import { fetchLiveDrivers } from './api';

export const DRIVERS_KEY = ['drivers'] as const;

export function useLiveDrivers() {
  return useQuery({
    queryKey: [...DRIVERS_KEY, 'live'],
    queryFn: fetchLiveDrivers,
    refetchInterval: BOARD_POLL_MS,
  });
}
