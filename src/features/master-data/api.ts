import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type Zone = Schemas['ZoneListResponseDto']['data'][number];

export async function fetchZones(): Promise<Zone[]> {
  const response = await apiClient.get<Schemas['ZoneListResponseDto']>('/zones');
  return response.data.data;
}

export async function createZone(body: Schemas['CreateZoneBodyDto']): Promise<void> {
  await apiClient.post('/zones', body);
}

export async function updateZone(
  input: Schemas['UpdateZoneBodyDto'] & { id: string },
): Promise<void> {
  const { id, ...body } = input;
  await apiClient.patch(`/zones/${id}`, body);
}

export async function deleteZone(id: string): Promise<void> {
  await apiClient.delete(`/zones/${id}`);
}
