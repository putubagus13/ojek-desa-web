import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SHIFT_POLL_MS } from '@/lib/constants';
import {
  endShift,
  fetchCurrentShift,
  fetchShifts,
  forceEndShift,
  markHandoverRead,
  startShift,
} from './api';

const SHIFTS_KEY = ['shifts'] as const;

export function useCurrentShift() {
  return useQuery({
    queryKey: [...SHIFTS_KEY, 'current'],
    queryFn: fetchCurrentShift,
    refetchInterval: SHIFT_POLL_MS,
  });
}

export function useShiftHistory(page: number) {
  return useQuery({
    queryKey: [...SHIFTS_KEY, 'history', page],
    queryFn: () => fetchShifts(page),
    placeholderData: keepPreviousData,
  });
}

/** Data dimuat ulang juga saat gagal: penolakan biasanya berarti layar sudah usang. */
function useShiftAction<Input>(mutationFn: (input: Input) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: SHIFTS_KEY }),
  });
}

export const useStartShift = () => useShiftAction<void>(startShift);
export const useEndShift = () => useShiftAction(endShift);
export const useMarkHandoverRead = () => useShiftAction(markHandoverRead);
export const useForceEndShift = () => useShiftAction(forceEndShift);
