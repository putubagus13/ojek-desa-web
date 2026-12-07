import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createAccount,
  fetchAccounts,
  resetDispatchKey,
  resetPassword,
  updateAccount,
  type AccountFilter,
} from './api';

const ACCOUNTS_KEY = ['users'] as const;

export function useAccounts(filter: AccountFilter) {
  return useQuery({
    queryKey: [...ACCOUNTS_KEY, filter],
    queryFn: () => fetchAccounts(filter),
    placeholderData: keepPreviousData,
  });
}

function useAccountAction<Input>(mutationFn: (input: Input) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ACCOUNTS_KEY }),
  });
}

export const useCreateAccount = () => useAccountAction(createAccount);
export const useUpdateAccount = () => useAccountAction(updateAccount);
export const useResetPassword = () => useAccountAction(resetPassword);
export const useResetDispatchKey = () => useAccountAction(resetDispatchKey);
