import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { searchCustomers } from './api';
import { toWhatsappDigits } from './phone';

/** Di bawah ini hasilnya terlalu banyak untuk membantu. */
const MIN_SEARCH_DIGITS = 4;

/** Customer lama untuk nomor yang sedang diketik: yang persis sama, dan saran lainnya. */
export function useCustomerLookup(phone: string) {
  const digits = phone.replace(/\D/g, '');
  const query = useQuery({
    queryKey: ['customers', 'search', digits],
    queryFn: () => searchCustomers(digits),
    enabled: digits.length >= MIN_SEARCH_DIGITS,
    placeholderData: keepPreviousData,
  });
  const found = digits.length >= MIN_SEARCH_DIGITS ? (query.data ?? []) : [];
  const match = found.find((item) => item.phone === toWhatsappDigits(phone));
  return { match, suggestions: match ? [] : found };
}
