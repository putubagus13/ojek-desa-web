import { MutationObserver } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/errors';
import { createQueryClient } from './query-client';

describe('createQueryClient', () => {
  it('aksi (mutasi) yang gagal menampilkan message dari API sebagai toast', async () => {
    const show = vi.spyOn(toast, 'error');
    const mutation = new MutationObserver(createQueryClient(), {
      mutationFn: () =>
        Promise.reject(new ApiError('ORDER_STATUS_INVALID', 'Muat ulang order', 409)),
    });

    await expect(mutation.mutate()).rejects.toBeInstanceOf(ApiError);

    expect(show).toHaveBeenCalledWith('Muat ulang order');
  });

  it.each([
    [new ApiError('ORDER_NOT_FOUND', 'x', 404), 1],
    [new ApiError('NETWORK_ERROR', 'x'), 3],
    [new ApiError('INTERNAL_ERROR', 'x', 500), 3],
  ])('query yang gagal dengan %o dicoba %i kali', async (error, attempts) => {
    const queryFn = vi.fn(() => Promise.reject(error));
    const client = createQueryClient();

    await expect(
      client.fetchQuery({ queryKey: ['uji', error.code], queryFn, retryDelay: 0 }),
    ).rejects.toBe(error);

    expect(queryFn).toHaveBeenCalledTimes(attempts);
  });
});
