import { useHasManualPermission } from '@/features/auth/hooks';
import type { OrderDetail } from '@/features/orders/api';
import { formatOrderNumber } from '@/features/orders/order.rules';
import { dispatchAction } from '../dispatch.rules';
import { useDispatchMode } from '../hooks';
import { driverAction, nextDriverStatus } from '../manual.rules';
import { ManualDriverButton } from './ManualDriverButton';
import { ManualStatusButton } from './ManualStatusButton';
import { SendToDriverButton } from './SendToDriverButton';

/** Tombol dispatch di detail order: otomatis untuk semua penulis, manual untuk yang berizin. */
export function DispatchActions({ order }: { order: OrderDetail }) {
  const permitted = useHasManualPermission();
  const mode = useDispatchMode().data?.mode;
  const send = dispatchAction(order);
  const manual = permitted ? driverAction(order) : null;
  const next = permitted ? nextDriverStatus(order.status) : null;
  const number = formatOrderNumber(order.dailyNumber);
  // Mode Manual hanya mengubah mana tombol utamanya (FR-DSP-02).
  const manualFirst = mode === 'MANUAL' && manual === 'assign';

  const sendButton = send && (
    <SendToDriverButton key="send" orderId={order.id} action={send} alternative={manualFirst} />
  );
  // Pilih dan ambil alih memakai kunci yang sama: dialog yang sedang diisi tidak boleh hilang hanya
  // karena ronde habis. Ganti driver berbeda maksud, jadi dialognya ditutup.
  const chooseButton = manual && (
    <ManualDriverButton
      key={manual === 'reassign' ? 'reassign' : 'choose'}
      orderId={order.id}
      number={number}
      action={manual}
      variant={manualFirst ? 'default' : 'outline'}
    />
  );

  return (
    <>
      {manualFirst ? [chooseButton, sendButton] : [sendButton, chooseButton]}
      {/* Kunci per status: dialog lama tidak boleh memajukan status dua langkah. */}
      {next && <ManualStatusButton key={next} orderId={order.id} number={number} next={next} />}
    </>
  );
}
