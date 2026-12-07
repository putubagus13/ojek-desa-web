import { ElevatedButton } from '@/features/elevation/components/ElevatedButton';
import type { DriverAction } from '../manual.rules';
import { ManualDriverForm } from './ManualDriverForm';

const TEXT: Record<DriverAction, { label: string; title: string; description: string }> = {
  assign: {
    label: 'Pilih driver',
    title: 'Pilih driver untuk order',
    description: 'Driver yang dipilih menerima detail order lewat bot.',
  },
  'take-over': {
    label: 'Ambil alih',
    title: 'Ambil alih order',
    description: 'Ronde otomatis yang sedang berjalan dihentikan.',
  },
  reassign: {
    label: 'Ganti driver',
    title: 'Ganti driver order',
    description: 'Driver lama kembali siap.',
  },
};

interface ManualDriverButtonProps {
  orderId: string;
  number: string;
  action: DriverAction;
  variant: 'default' | 'outline';
}

export function ManualDriverButton({ orderId, number, action, variant }: ManualDriverButtonProps) {
  const { label, title, description } = TEXT[action];

  return (
    <ElevatedButton
      label={label}
      variant={variant}
      title={`${title} ${number}`}
      description={description}
    >
      {(close) => <ManualDriverForm orderId={orderId} action={action} onDone={close} />}
    </ElevatedButton>
  );
}
