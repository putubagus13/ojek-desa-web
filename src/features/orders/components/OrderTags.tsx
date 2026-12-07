import { formatShortTime } from '@/lib/format';
import type { Order } from '../api';
import { STATUS_LABEL } from '../order.rules';

function tagsOf(order: Order, timeZone: string): string[] {
  return [
    order.status === 'CANCELLED' || order.status === 'COMPLETED' ? STATUS_LABEL[order.status] : '',
    order.locked ? 'Menunggu transfer' : '',
    order.isOutOfZone ? 'Luar zona' : '',
    order.scheduledAt ? `Jemput ${formatShortTime(order.scheduledAt, timeZone)}` : '',
    order.round ? `Peminat: ${order.round.interestCount}` : '',
  ].filter(Boolean);
}

export function OrderTags({ order, timeZone }: { order: Order; timeZone: string }) {
  return (
    <ul className="flex flex-wrap gap-1 empty:hidden">
      {tagsOf(order, timeZone).map((tag) => (
        <li key={tag} className="rounded border bg-muted px-1.5 text-xs">
          {tag}
        </li>
      ))}
    </ul>
  );
}
