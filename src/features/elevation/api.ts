import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { useElevationStore } from '@/stores/elevation.store';

type Schemas = components['schemas'];

/** Mengatur atau mengganti PIN sendiri; password membuktikan pemilik akun yang melakukannya. */
export async function setDispatchKey(body: Schemas['SetDispatchKeyBodyDto']): Promise<void> {
  await apiClient.put('/auth/dispatch-key', body);
}

/** Menukar PIN dengan elevation token, yang hanya disimpan di memori (PRD 7.3). */
export async function elevate(pin: string): Promise<void> {
  const response = await apiClient.post<Schemas['ElevationResponseDto']>('/auth/elevate', { pin });
  const { elevationToken, expiresAt } = response.data.data;
  useElevationStore.getState().open(elevationToken, new Date(expiresAt));
}
