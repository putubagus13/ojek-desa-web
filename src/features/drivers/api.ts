import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { PAGE_SIZE } from '@/lib/constants';

type Schemas = components['schemas'];

export type LiveDriver = Schemas['LiveDriversResponseDto']['data'][number];
export type Driver = Schemas['DriverResponseDto']['data'];
export type DriverPage = Schemas['DriverListResponseDto'];
export type DriverBody = Schemas['CreateDriverBodyDto'];
export type ActivationLink = Schemas['ActivationLinkResponseDto']['data'];

/** String kosong berarti "semua". */
export interface AccountFilter {
  page: number;
  q: string;
  accountStatus: string;
}

export async function fetchLiveDrivers(): Promise<LiveDriver[]> {
  const response = await apiClient.get<Schemas['LiveDriversResponseDto']>('/drivers/live');
  return response.data.data;
}

export async function fetchDrivers({ page, q, accountStatus }: AccountFilter): Promise<DriverPage> {
  const response = await apiClient.get<DriverPage>('/drivers', {
    params: {
      page,
      pageSize: PAGE_SIZE,
      q: q || undefined,
      accountStatus: accountStatus || undefined,
    },
  });
  return response.data;
}

export async function fetchDriver(id: string): Promise<Driver> {
  const response = await apiClient.get<Schemas['DriverResponseDto']>(`/drivers/${id}`);
  return response.data.data;
}

export async function createDriver(body: DriverBody): Promise<Driver> {
  const response = await apiClient.post<Schemas['DriverResponseDto']>('/drivers', body);
  return response.data.data;
}

export async function updateDriver(input: DriverBody & { id: string }): Promise<void> {
  const { id, ...body } = input;
  await apiClient.patch(`/drivers/${id}`, body);
}

/** Foto butuh token, jadi diambil sebagai blob; `<img src>` biasa akan ditolak. */
export async function fetchDriverPhoto(id: string): Promise<Blob> {
  const response = await apiClient.get<Blob>(`/drivers/${id}/photo`, { responseType: 'blob' });
  return response.data;
}

export async function uploadDriverPhoto(input: { id: string; file: File }): Promise<void> {
  const form = new FormData();
  form.append('file', input.file);
  await apiClient.post(`/drivers/${input.id}/photo`, form);
}

export async function deleteDriverPhoto(id: string): Promise<void> {
  await apiClient.delete(`/drivers/${id}/photo`);
}

export async function createActivationLink(id: string): Promise<ActivationLink> {
  const response = await apiClient.post<Schemas['ActivationLinkResponseDto']>(
    `/drivers/${id}/activation-link`,
  );
  return response.data.data;
}

export async function activateDriver(id: string): Promise<void> {
  await apiClient.post(`/drivers/${id}/activate`);
}

export async function suspendDriver(id: string): Promise<void> {
  await apiClient.post(`/drivers/${id}/suspend`);
}
