import { useState } from 'react';
import { Page } from '@/components/shared/Page';
import { useCurrentUser } from '@/features/auth/hooks';
import type { AccountFilter } from '../api';
import { AddDriverButton } from '../components/AddDriverButton';
import { DriverList } from '../components/DriverList';
import { DriverSearch } from '../components/DriverSearch';
import { DriverTabs } from '../components/DriverTabs';

export function ManageDriversPage() {
  const { role } = useCurrentUser();
  const [filter, setFilter] = useState<AccountFilter>({ page: 1, q: '', accountStatus: '' });

  return (
    <Page title="Driver" actions={role === 'OWNER' && <AddDriverButton />}>
      <DriverTabs />
      <DriverSearch filter={filter} onChange={setFilter} />
      <DriverList filter={filter} onPageChange={(page) => setFilter({ ...filter, page })} />
    </Page>
  );
}
