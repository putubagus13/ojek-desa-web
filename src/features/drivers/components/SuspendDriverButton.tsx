import { ActionDialog } from '@/components/shared/ActionDialog';
import { Button } from '@/components/ui/button';

interface SuspendDriverButtonProps {
  name: string;
  disabled: boolean;
  pending: boolean;
  /** Panggil `close` hanya bila server menerima. */
  onConfirm: (close: () => void) => void;
}

export function SuspendDriverButton(props: SuspendDriverButtonProps) {
  return (
    <ActionDialog
      triggerLabel="Tangguhkan"
      triggerVariant="outline"
      triggerDisabled={props.disabled}
      title={`Tangguhkan ${props.name}?`}
      description="Driver langsung tidak bertugas dan tidak bisa memakai bot sampai diaktifkan lagi."
    >
      {(close) => (
        <Button disabled={props.pending} onClick={() => props.onConfirm(close)}>
          Ya, tangguhkan
        </Button>
      )}
    </ActionDialog>
  );
}
