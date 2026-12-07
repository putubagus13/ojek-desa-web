import { apiClient } from '@/lib/api/client';
import { env } from '@/lib/env';
import { healthSchema, type Health } from './schemas';

const UNHEALTHY_STATUS = 503;

/** `/health` berada di luar prefix `/api/v1`; 503 tetap membawa rincian dependensi yang mati. */
export async function fetchHealth(): Promise<Health> {
  const response = await apiClient.get<unknown>('/health', {
    baseURL: env.apiUrl,
    validateStatus: (status) => status === 200 || status === UNHEALTHY_STATUS,
  });
  return healthSchema.parse(response.data);
}
