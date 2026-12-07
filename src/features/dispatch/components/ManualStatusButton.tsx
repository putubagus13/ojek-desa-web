import { ElevatedButton } from '@/features/elevation/components/ElevatedButton';
import { ElevationDialog } from '@/features/elevation/components/ElevationDialog';
import { STATUS_LABEL } from '@/features/orders/order.rules';
import { setDriverStatus } from '../api';
import type { DriverStatus } from '../manual.rules';

interface ManualStatusButtonProps {
  orderId: string;
  number: string;
  next: DriverStatus;
}

export function ManualStatusButton({ orderId, number, next }: ManualStatusButtonProps) {
  return (
    <ElevatedButton
      label="Ubah status"
      variant="outline"
      title={`Ubah status order ${number}`}
      description="Dilakukan atas nama driver, misalnya saat HP-nya mati."
    >
      {(close) => (
        <ElevationDialog
          submitLabel={`Tandai ${STATUS_LABEL[next]}`}
          successMessage="Status diubah"
          run={(reason) => setDriverStatus(orderId, { status: next, reason })}
          onDone={close}
        />
      )}
    </ElevatedButton>
  );
}
