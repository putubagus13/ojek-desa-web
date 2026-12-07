import { apiClient } from '@/lib/api/client';
import type { components, operations } from '@/lib/api/schema';

type Schemas = components['schemas'];
type ListResponse = Schemas['OrderListResponseDto'];
type OrderResponse = Schemas['OrderResponseDto'];

export type CreateOrderBody = Schemas['CreateOrderBodyDto'];
export type OrderDetail = OrderResponse['data'];
export type OrderMessage = Schemas['OrderMessagesResponseDto']['data'][number];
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

export async function createOrder(body: CreateOrderBody): Promise<OrderDetail> {
  const response = await apiClient.post<OrderResponse>('/orders', body);
  return response.data.data;
}

export async function fetchOrder(id: string): Promise<OrderDetail> {
  const response = await apiClient.get<OrderResponse>(`/orders/${id}`);
  return response.data.data;
}

export async function fetchOrderMessages(id: string): Promise<OrderMessage[]> {
  const response = await apiClient.get<Schemas['OrderMessagesResponseDto']>(
    `/orders/${id}/messages`,
  );
  return response.data.data;
}
