import { useState } from 'react';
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
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Driver</h1>
        {role === 'OWNER' && <AddDriverButton />}
      </div>
      <DriverTabs />
      <DriverSearch filter={filter} onChange={setFilter} />
      <DriverList filter={filter} onPageChange={(page) => setFilter({ ...filter, page })} />
    </div>
  );
}
