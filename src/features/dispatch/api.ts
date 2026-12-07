import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import type { DriverAction, DriverStatus } from './manual.rules';

type Schemas = components['schemas'];

export type DispatchModeState = Schemas['DispatchModeResponseDto']['data'];
export type CandidateList = Schemas['CandidateListResponseDto']['data'];
export type Candidate = CandidateList['candidates'][number];

export async function sendToDriver(orderId: string): Promise<void> {
  const body: Schemas['DispatchBodyDto'] = { mode: 'AUTO' };
  await apiClient.post(`/orders/${orderId}/dispatch`, body);
}

export async function fetchCandidates(orderId: string): Promise<CandidateList> {
  const response = await apiClient.get<Schemas['CandidateListResponseDto']>(
    `/orders/${orderId}/candidates`,
  );
  return response.data.data;
}

export async function setDriver(
  orderId: string,
  action: DriverAction,
  body: Schemas['ManualDriverBodyDto'],
): Promise<void> {
  await apiClient.post(`/orders/${orderId}/${action}`, body, { elevated: true });
}

export async function setDriverStatus(
  orderId: string,
  body: { status: DriverStatus; reason: string },
): Promise<void> {
  await apiClient.post(`/orders/${orderId}/status`, body, { elevated: true });
}

export async function fetchDispatchMode(): Promise<DispatchModeState> {
  const response = await apiClient.get<Schemas['DispatchModeResponseDto']>('/dispatch/mode');
  return response.data.data;
}

export async function setDispatchMode(body: Schemas['SetDispatchModeBodyDto']): Promise<void> {
  await apiClient.put('/dispatch/mode', body, { elevated: true });
}
