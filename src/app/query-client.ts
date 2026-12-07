import { MutationCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { toApiError } from '@/lib/api/errors';

const MAX_QUERY_RETRIES = 2;

/** Penolakan 4xx tidak akan berubah bila diulang; hanya gangguan sementara yang dicoba lagi. */
function shouldRetry(failureCount: number, error: unknown): boolean {
  const { status } = toApiError(error);
  if (status !== undefined && status < 500) return false;
  return failureCount < MAX_QUERY_RETRIES;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    // Aturan frontend: `message` dari API tampil sebagai toast untuk setiap aksi yang gagal.
    mutationCache: new MutationCache({
      onError: (error) => {
        toast.error(toApiError(error).message);
      },
    }),
    defaultOptions: { queries: { retry: shouldRetry } },
  });
}
