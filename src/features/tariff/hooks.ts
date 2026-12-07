import { useMutation, useQuery } from '@tanstack/react-query';
import { requestQuote, type QuoteBody } from './api';

export const useQuote = () => useMutation({ mutationFn: requestQuote });

/** Tarif yang mengikuti isian form; `null` berarti rutenya belum lengkap. */
export function useLiveQuote(body: QuoteBody | null) {
  return useQuery({
    queryKey: ['tariff', 'quote', body],
    queryFn: () => requestQuote(body as QuoteBody),
    enabled: body !== null,
  });
}
