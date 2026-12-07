import { ActionDialog } from '@/components/shared/ActionDialog';
import type { Shift } from '../api';
import { ForceEndForm } from './ForceEndForm';

interface OwnerShiftControlsProps {
  current: Shift | null;
  startedAt: string | null;
}

export function OwnerShiftControls({ current, startedAt }: OwnerShiftControlsProps) {
  if (!current) return <p className="text-sm">Tidak ada admin yang sedang bertugas.</p>;

  return (
    <>
      <p className="text-sm">
        {current.adminName} sedang bertugas{startedAt && ` sejak ${startedAt}`}.
      </p>
      <div>
        <ActionDialog
          triggerLabel="Tutup paksa"
          triggerVariant="outline"
          title={`Tutup paksa shift ${current.adminName}`}
          description="Tindakan ini tercatat di audit log."
        >
          {(close) => <ForceEndForm shiftId={current.id} onDone={close} />}
        </ActionDialog>
      </div>
    </>
  );
}
