import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createLandmark,
  createZone,
  deleteLandmark,
  deleteZone,
  fetchLandmarks,
  fetchZones,
  updateLandmark,
  updateZone,
} from './api';

const MASTER_KEY = ['master-data'] as const;

export function useZones() {
  return useQuery({ queryKey: [...MASTER_KEY, 'zones'], queryFn: fetchZones });
}

export function useLandmarks() {
  return useQuery({ queryKey: [...MASTER_KEY, 'landmarks'], queryFn: fetchLandmarks });
}

/** Zona, patokan, dan jarak saling merujuk (jumlah, kode), jadi dimuat ulang bersama. */
function useMasterAction<Input, Result>(mutationFn: (input: Input) => Promise<Result>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MASTER_KEY }),
  });
}

export const useCreateZone = () => useMasterAction(createZone);
export const useUpdateZone = () => useMasterAction(updateZone);
export const useDeleteZone = () => useMasterAction(deleteZone);
export const useCreateLandmark = () => useMasterAction(createLandmark);
export const useUpdateLandmark = () => useMasterAction(updateLandmark);
export const useDeleteLandmark = () => useMasterAction(deleteLandmark);
