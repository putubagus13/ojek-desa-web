import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type QuoteBody = Schemas['QuoteBodyDto'];
export type Quote = Schemas['QuoteResponseDto']['data'];

export async function requestQuote(body: QuoteBody): Promise<Quote> {
  const response = await apiClient.post<Schemas['QuoteResponseDto']>('/tariff/quote', body);
  return response.data.data;
}
