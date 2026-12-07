import { ActionDialog } from '@/components/shared/ActionDialog';
import { Button } from '@/components/ui/button';
import { useMarkPrepaid } from '../hooks';

export function MarkPrepaidDialog({ orderId }: { orderId: string }) {
  const mark = useMarkPrepaid();

  return (
    <ActionDialog
      triggerLabel="Transfer diterima"
      title="Transfer sudah diterima?"
      description="Pastikan uangnya benar-benar masuk. Order terbuka untuk dikonfirmasi."
    >
      {(close) => (
        <Button
          disabled={mark.isPending}
          onClick={() => mark.mutate(orderId, { onSuccess: close })}
        >
          Ya, sudah diterima
        </Button>
      )}
    </ActionDialog>
  );
}
