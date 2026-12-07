import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createZone, deleteZone, fetchZones, updateZone } from './api';

const MASTER_KEY = ['master-data'] as const;

export function useZones() {
  return useQuery({ queryKey: [...MASTER_KEY, 'zones'], queryFn: fetchZones });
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
