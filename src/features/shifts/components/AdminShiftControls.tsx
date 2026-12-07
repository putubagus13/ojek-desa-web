import { ActionDialog } from '@/components/shared/ActionDialog';
import { Button } from '@/components/ui/button';
import type { Shift } from '../api';
import { useStartShift } from '../hooks';
import { EndShiftForm } from './EndShiftForm';

interface AdminShiftControlsProps {
  current: Shift | null;
  userId: string;
  startedAt: string | null;
}

export function AdminShiftControls({ current, userId, startedAt }: AdminShiftControlsProps) {
  const start = useStartShift();

  if (!current) {
    return (
      <>
        <p className="text-sm">Belum ada shift yang berjalan.</p>
        <Button className="self-start" disabled={start.isPending} onClick={() => start.mutate()}>
          Mulai shift
        </Button>
      </>
    );
  }
  if (current.userId !== userId) {
    return <p className="text-sm">Tunggu sampai shift {current.adminName} berakhir.</p>;
  }
  return (
    <>
      <p className="text-sm">Shift Anda berjalan{startedAt && ` sejak ${startedAt}`}.</p>
      <div>
        <ActionDialog triggerLabel="Akhiri shift" title="Akhiri shift">
          {(close) => <EndShiftForm onDone={close} />}
        </ActionDialog>
      </div>
    </>
  );
}
