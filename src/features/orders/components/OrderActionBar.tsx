import { ActionDialog } from '@/components/shared/ActionDialog';
import { Button } from '@/components/ui/button';
import { SendToDriverButton } from '@/features/dispatch/components/SendToDriverButton';
import { dispatchAction } from '@/features/dispatch/dispatch.rules';
import type { OrderDetail } from '../api';
import { useCanWriteOrders, useConfirmOrder } from '../hooks';
import { formatOrderNumber, orderActions } from '../order.rules';
import { CancelOrderForm } from './CancelOrderForm';
import { EditOrderForm } from './EditOrderForm';
import { MarkPrepaidDialog } from './MarkPrepaidDialog';

export function OrderActionBar({ order, timeZone }: { order: OrderDetail; timeZone: string }) {
  const canWrite = useCanWriteOrders();
  const confirm = useConfirmOrder();
  const actions = orderActions(order);
  const dispatch = dispatchAction(order);
  const number = formatOrderNumber(order.dailyNumber);
  if (!canWrite) return null;

  return (
    <div className="flex flex-wrap gap-2 empty:hidden">
      {actions.confirm && (
        <Button size="sm" disabled={confirm.isPending} onClick={() => confirm.mutate(order.id)}>
          Konfirmasi
        </Button>
      )}
      {dispatch && <SendToDriverButton orderId={order.id} action={dispatch} />}
      {actions.markPrepaid && <MarkPrepaidDialog orderId={order.id} />}
      {actions.edit && (
        <ActionDialog triggerLabel="Ubah" triggerVariant="outline" title={`Ubah order ${number}`}>
          {(close) => <EditOrderForm order={order} timeZone={timeZone} onDone={close} />}
        </ActionDialog>
      )}
      {actions.cancel && (
        <ActionDialog
          triggerLabel="Batalkan order"
          triggerVariant="outline"
          title={`Batalkan order ${number}?`}
        >
          {(close) => <CancelOrderForm orderId={order.id} onDone={close} />}
        </ActionDialog>
      )}
    </div>
  );
}
