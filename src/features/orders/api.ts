import { apiClient } from '@/lib/api/client';
import type { components, operations } from '@/lib/api/schema';

type ListResponse = components['schemas']['OrderListResponseDto'];
export type Order = ListResponse['data'][number];
export type OrderQuery = NonNullable<operations['OrdersController_list']['parameters']['query']>;

export interface OrderPage {
  items: Order[];
  total: number;
}

export async function fetchOrders(params: OrderQuery): Promise<OrderPage> {
  const response = await apiClient.get<ListResponse>('/orders', { params });
  return { items: response.data.data, total: response.data.meta.total };
}
