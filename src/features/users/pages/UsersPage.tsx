import { useState } from 'react';
import { ActionDialog } from '@/components/shared/ActionDialog';
import type { AccountFilter } from '../api';
import { AccountList } from '../components/AccountList';
import { AccountSearch } from '../components/AccountSearch';
import { CreateAccountForm } from '../components/CreateAccountForm';

export function UsersPage() {
  const [filter, setFilter] = useState<AccountFilter>({ page: 1, q: '' });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Akun</h1>
        <ActionDialog triggerLabel="Tambah akun" title="Tambah akun">
          {(close) => <CreateAccountForm onDone={close} />}
        </ActionDialog>
      </div>
      <AccountSearch onSearch={(q) => setFilter({ page: 1, q })} />
      <AccountList filter={filter} onPageChange={(page) => setFilter({ ...filter, page })} />
    </div>
  );
}
