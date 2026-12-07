import { useState } from 'react';
import { ElevationDialog } from '@/features/elevation/components/ElevationDialog';
import { setDriver } from '../api';
import { useCandidates } from '../hooks';
import type { DriverAction } from '../manual.rules';
import { CandidateList } from './CandidateList';

interface ManualDriverFormProps {
  orderId: string;
  action: DriverAction;
  onDone: () => void;
}

export function ManualDriverForm({ orderId, action, onDone }: ManualDriverFormProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const candidates = useCandidates(orderId);
  // Driver yang sudah hilang dari daftar tidak boleh ikut terkirim.
  const driver = candidates.data?.candidates.find((item) => item.driverId === selected);
  const replacing = action === 'reassign';

  return (
    <ElevationDialog
      submitLabel={replacing ? 'Ganti driver' : 'Tetapkan driver'}
      successMessage={replacing ? 'Driver diganti' : 'Driver ditetapkan'}
      ready={driver !== undefined}
      run={async (reason) => {
        if (driver) await setDriver(orderId, action, { driverId: driver.driverId, reason });
      }}
      onDone={onDone}
    >
      <CandidateList query={candidates} selected={selected} onSelect={setSelected} />
    </ElevationDialog>
  );
}
