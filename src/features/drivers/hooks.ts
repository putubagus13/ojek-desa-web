import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { BOARD_POLL_MS } from '@/lib/constants';
import {
  activateDriver,
  createActivationLink,
  createDriver,
  deleteDriverPhoto,
  fetchDriver,
  fetchDriverPhoto,
  fetchDrivers,
  fetchLiveDrivers,
  suspendDriver,
  updateDriver,
  uploadDriverPhoto,
  type AccountFilter,
} from './api';

export const DRIVERS_KEY = ['drivers'] as const;
/** Terpisah dari `DRIVERS_KEY`: event status driver tidak perlu mengunduh ulang foto. */
const PHOTO_KEY = 'driver-photo';

export function useLiveDrivers() {
  return useQuery({
    queryKey: [...DRIVERS_KEY, 'live'],
    queryFn: fetchLiveDrivers,
    refetchInterval: BOARD_POLL_MS,
  });
}

export function useDrivers(filter: AccountFilter) {
  return useQuery({
    queryKey: [...DRIVERS_KEY, 'list', filter],
    queryFn: () => fetchDrivers(filter),
    placeholderData: keepPreviousData,
  });
}

export function useDriver(id: string) {
  return useQuery({ queryKey: [...DRIVERS_KEY, 'detail', id], queryFn: () => fetchDriver(id) });
}

export function useDriverPhoto(id: string, enabled: boolean) {
  return useQuery({ queryKey: [PHOTO_KEY, id], queryFn: () => fetchDriverPhoto(id), enabled });
}

function useDriverAction<Input, Result>(
  mutationFn: (input: Input) => Promise<Result>,
  gcTime?: number,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    gcTime,
    // Juga saat ditolak: penolakan biasanya berarti data di layar sudah usang.
    onSettled: () => queryClient.invalidateQueries({ queryKey: DRIVERS_KEY }),
  });
}

export const useCreateDriver = () => useDriverAction(createDriver);
export const useUpdateDriver = () => useDriverAction(updateDriver);
export const useActivateDriver = () => useDriverAction(activateDriver);
export const useSuspendDriver = () => useDriverAction(suspendDriver);
/** Link bersifat rahasia: hasilnya dibuang begitu dialog ditutup, tidak disimpan di cache. */
export const useActivationLink = () => useDriverAction(createActivationLink, 0);

/** Alamat foto tidak berubah saat diganti, jadi unduhan ulang harus diminta di sini. */
export function useUploadPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadDriverPhoto,
    onSuccess: async (_, { id }) => {
      toast.success('Foto disimpan');
      await Promise.all([
        queryClient.resetQueries({ queryKey: [PHOTO_KEY, id] }),
        queryClient.invalidateQueries({ queryKey: DRIVERS_KEY }),
      ]);
    },
  });
}

export function useDeletePhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteDriverPhoto,
    onSuccess: async (_, id) => {
      toast.success('Foto dihapus');
      await queryClient.invalidateQueries({ queryKey: DRIVERS_KEY });
      queryClient.removeQueries({ queryKey: [PHOTO_KEY, id] });
    },
  });
}
