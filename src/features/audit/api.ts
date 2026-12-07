import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { PAGE_SIZE } from '@/lib/constants';
import type { AuditParams } from './audit.rules';

type Schemas = components['schemas'];

export type AuditPage = Schemas['AuditLogListResponseDto'];
export type AuditEntry = AuditPage['data'][number];
export type Actor = Schemas['UserListResponseDto']['data'][number];

/** Batas `pageSize` API; akun dashboard sebuah desa jauh di bawah ini. */
const MAX_ACTORS = 100;

export async function fetchAuditLogs(params: AuditParams & { page: number }): Promise<AuditPage> {
  const response = await apiClient.get<AuditPage>('/audit-logs', {
    params: { ...params, pageSize: PAGE_SIZE },
  });
  return response.data;
}

export async function fetchActors(): Promise<Actor[]> {
  const response = await apiClient.get<Schemas['UserListResponseDto']>('/users', {
    params: { page: 1, pageSize: MAX_ACTORS },
  });
  return response.data.data;
}
