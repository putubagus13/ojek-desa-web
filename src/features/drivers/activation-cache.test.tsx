import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { apiUrl, server } from '@/test/server';
import { useActivationLink } from './hooks';

it('link aktivasi tidak tertinggal di cache setelah dialognya ditutup', async () => {
  server.use(
    http.post(apiUrl('/drivers/d-wayan/activation-link'), () =>
      HttpResponse.json({ data: { link: 'rahasia', qrCode: 'data:,', expiresAt: '' } }),
    ),
  );
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result, unmount } = renderHook(() => useActivationLink(), { wrapper });
  await act(() => result.current.mutateAsync('d-wayan'));
  expect(client.getMutationCache().getAll()).toHaveLength(1);

  unmount();

  await vi.waitFor(() => expect(client.getMutationCache().getAll()).toHaveLength(0));
});
