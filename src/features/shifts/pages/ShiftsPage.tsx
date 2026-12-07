import { Page } from '@/components/shared/Page';
import { useCurrentUser } from '@/features/auth/hooks';
import { PendingHandoverCard } from '../components/PendingHandoverCard';
import { ShiftHistory } from '../components/ShiftHistory';
import { ShiftStatusCard } from '../components/ShiftStatusCard';

export function ShiftsPage() {
  const { role } = useCurrentUser();

  return (
    <Page title="Shift">
      {role === 'ADMIN' && <PendingHandoverCard />}
      <ShiftStatusCard />
      <ShiftHistory />
    </Page>
  );
}
