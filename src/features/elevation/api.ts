import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

/** Mengatur atau mengganti PIN sendiri; password membuktikan pemilik akun yang melakukannya. */
export async function setDispatchKey(body: Schemas['SetDispatchKeyBodyDto']): Promise<void> {
  await apiClient.put('/auth/dispatch-key', body);
}
