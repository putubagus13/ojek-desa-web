import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type LiveDriver = Schemas['LiveDriversResponseDto']['data'][number];

export async function fetchLiveDrivers(): Promise<LiveDriver[]> {
  const response = await apiClient.get<Schemas['LiveDriversResponseDto']>('/drivers/live');
  return response.data.data;
}
