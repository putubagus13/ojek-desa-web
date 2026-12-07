import { apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { PAGE_SIZE } from '@/lib/constants';

type Schemas = components['schemas'];

export type AccountPage = Schemas['UserListResponseDto'];
export type Account = AccountPage['data'][number];

export interface AccountFilter {
  page: number;
  q: string;
}

export async function fetchAccounts({ page, q }: AccountFilter): Promise<AccountPage> {
  const response = await apiClient.get<AccountPage>('/users', {
    params: { page, pageSize: PAGE_SIZE, q: q || undefined },
  });
  return response.data;
}

export async function createAccount(body: Schemas['CreateUserBodyDto']): Promise<void> {
  await apiClient.post('/users', body);
}

export async function updateAccount(
  input: Schemas['UpdateUserBodyDto'] & { id: string },
): Promise<void> {
  const { id, ...body } = input;
  await apiClient.patch(`/users/${id}`, body);
}

export async function resetPassword(input: { id: string; newPassword: string }): Promise<void> {
  await apiClient.post(`/users/${input.id}/reset-password`, { newPassword: input.newPassword });
}

/** OWNER mengatur PIN Kunci Dispatch akun lain; sekaligus membuka blokirnya. */
export async function resetDispatchKey(input: { id: string; pin: string }): Promise<void> {
  await apiClient.put(`/users/${input.id}/dispatch-key`, { pin: input.pin });
}
