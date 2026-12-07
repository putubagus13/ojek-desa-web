import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { fetchSettings, fetchTimeZone, saveSettings } from './api';
import { changedValues, type Setting } from './settings.rules';

export function useTimeZone() {
  return useQuery({
    queryKey: ['settings', 'time-zone'],
    queryFn: fetchTimeZone,
    staleTime: Number.POSITIVE_INFINITY,
  });
}

export function useSettings() {
  return useQuery({ queryKey: ['settings', 'all'], queryFn: fetchSettings });
}

/** Menit sebelum jemput saat backend mengirim order terjadwal; `null` bila tidak diketahui. */
export function useScheduledLeadMin() {
  return useQuery({
    queryKey: ['settings', 'all'],
    queryFn: fetchSettings,
    select: (settings) => {
      const value = settings.find((item) => item.key === 'dispatch.scheduledLeadMin')?.value;
      return typeof value === 'number' ? value : null;
    },
  });
}

export function useSaveSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveSettings,
    // Termasuk zona waktu, yang dipakai halaman lain.
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Pengaturan disimpan');
    },
  });
}

/** Menyimpan satu kelompok: hanya nilai yang benar-benar berubah yang dikirim. */
export function useSaveGroup(settings: Setting[]) {
  const save = useSaveSettings();
  const saveGroup = (values: Record<string, number | string>) => {
    const changes = changedValues(settings, values);
    // Mis. "030" untuk 30: formulir menganggapnya berubah, nilainya tidak.
    if (Object.keys(changes).length === 0) return void toast.info('Tidak ada nilai yang berubah');
    const reason = String(values.reason ?? '');
    save.mutate({ values: changes, ...(reason ? { reason } : {}) });
  };
  return { saveGroup, isPending: save.isPending, error: save.error };
}
