import { Link } from 'react-router';
import { formatRupiah, formatShortTime } from '@/lib/format';
import type { Order } from '../api';
import { formatOrderNumber, STATUS_LABEL } from '../order.rules';

export function DriverOrderRows({ orders, timeZone }: { orders: Order[]; timeZone: string }) {
  if (orders.length === 0) {
    return <p className="text-sm text-muted-foreground">Belum ada order.</p>;
  }

  return (
    <ul className="divide-y rounded-lg border text-sm">
      {orders.map((order) => (
        <li key={order.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-3 py-2">
          <Link to={`/orders/${order.id}`} className="font-medium text-primary hover:underline">
            {formatOrderNumber(order.dailyNumber)}
          </Link>
          <span className="text-muted-foreground">
            {formatShortTime(order.createdAt, timeZone)}
          </span>
          <span>
            {order.pickup.text} → {order.drop.text}
          </span>
          <span className="ml-auto">
            {formatRupiah(order.fare)} · {STATUS_LABEL[order.status]}
          </span>
        </li>
      ))}
    </ul>
  );
}
