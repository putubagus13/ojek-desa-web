import { Page } from '@/components/shared/Page';
import { useState } from 'react';
import { ActionDialog } from '@/components/shared/ActionDialog';
import type { AccountFilter } from '../api';
import { AccountList } from '../components/AccountList';
import { AccountSearch } from '../components/AccountSearch';
import { CreateAccountForm } from '../components/CreateAccountForm';

export function UsersPage() {
  const [filter, setFilter] = useState<AccountFilter>({ page: 1, q: '' });

  return (
    <Page
      title="Akun"
      actions={
        <ActionDialog triggerLabel="Tambah akun" title="Tambah akun">
          {(close) => <CreateAccountForm onDone={close} />}
        </ActionDialog>
      }
    >
      <AccountSearch onSearch={(q) => setFilter({ page: 1, q })} />
      <AccountList filter={filter} onPageChange={(page) => setFilter({ ...filter, page })} />
    </Page>
  );
}
