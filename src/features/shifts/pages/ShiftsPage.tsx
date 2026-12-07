import { useCurrentUser } from '@/features/auth/hooks';
import { PendingHandoverCard } from '../components/PendingHandoverCard';
import { ShiftHistory } from '../components/ShiftHistory';
import { ShiftStatusCard } from '../components/ShiftStatusCard';

export function ShiftsPage() {
  const { role } = useCurrentUser();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Shift</h1>
      {role === 'ADMIN' && <PendingHandoverCard />}
      <ShiftStatusCard />
      <ShiftHistory />
    </div>
  );
}
