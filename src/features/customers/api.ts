import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

type ListResponse = components['schemas']['CustomerListResponseDto'];
export type Customer = ListResponse['data'][number];

const SUGGESTION_COUNT = 5;

export async function searchCustomers(q: string): Promise<Customer[]> {
  const response = await apiClient.get<ListResponse>('/customers', {
    params: { q, pageSize: SUGGESTION_COUNT },
  });
  return response.data.data;
}
