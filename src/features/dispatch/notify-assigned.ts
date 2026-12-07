import type { QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { orderQuery } from '@/features/orders/hooks';
import { formatOrderNumber } from '@/features/orders/order.rules';
import { ASSIGNED_TOAST_MS } from '@/lib/constants';

/** Admin perlu segera meneruskan info driver ke customer lewat WhatsApp. */
export async function notifyAssigned(
  queryClient: QueryClient,
  orderId: string,
  open: (path: string) => void,
): Promise<void> {
  // Event hanya membawa id; nomor order tidak pernah berubah, jadi data cache pun cukup.
  const order = await queryClient.ensureQueryData(orderQuery(orderId)).catch(() => undefined);
  const subject = order ? `Order ${formatOrderNumber(order.dailyNumber)}` : 'Sebuah order';

  toast.success(`${subject} sudah dapat driver`, {
    duration: ASSIGNED_TOAST_MS,
    action: { label: 'Buka', onClick: () => open(`/orders/${orderId}`) },
  });
}
