import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

type ListResponse = components['schemas']['CustomerListResponseDto'];
export type Customer = ListResponse['data'][number];
export type UpdateCustomerBody = components['schemas']['UpdateCustomerBodyDto'];

const SUGGESTION_COUNT = 5;

export async function searchCustomers(q: string): Promise<Customer[]> {
  const response = await apiClient.get<ListResponse>('/customers', {
    params: { q, pageSize: SUGGESTION_COUNT },
  });
  return response.data.data;
}

export async function updateCustomer({ id, ...body }: UpdateCustomerBody & { id: string }) {
  await apiClient.patch(`/customers/${id}`, body);
}
