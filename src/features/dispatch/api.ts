import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export async function sendToDriver(orderId: string): Promise<void> {
  const body: components['schemas']['DispatchBodyDto'] = { mode: 'AUTO' };
  await apiClient.post(`/orders/${orderId}/dispatch`, body);
}
