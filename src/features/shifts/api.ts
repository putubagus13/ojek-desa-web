import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { PAGE_SIZE } from '@/lib/constants';

type Schemas = components['schemas'];

export type ShiftPage = Schemas['ShiftListResponseDto'];
export type Shift = ShiftPage['data'][number];

export async function fetchCurrentShift(): Promise<Shift | null> {
  const response = await apiClient.get<Schemas['CurrentShiftResponseDto']>('/shifts/current');
  return response.data.data;
}

export async function fetchShifts(page: number): Promise<ShiftPage> {
  const response = await apiClient.get<ShiftPage>('/shifts', {
    params: { page, pageSize: PAGE_SIZE },
  });
  return response.data;
}

export async function startShift(): Promise<void> {
  await apiClient.post('/shifts/start');
}

export async function endShift(body: Schemas['EndShiftBodyDto']): Promise<void> {
  await apiClient.post('/shifts/end', body);
}

export async function markHandoverRead(shiftId: string): Promise<void> {
  await apiClient.post(`/shifts/${shiftId}/handover/read`);
}

export async function forceEndShift(
  input: Schemas['ForceEndShiftBodyDto'] & { shiftId: string },
): Promise<void> {
  const { shiftId, ...body } = input;
  await apiClient.post(`/shifts/${shiftId}/force-end`, body);
}
