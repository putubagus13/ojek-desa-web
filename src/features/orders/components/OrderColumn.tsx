import type { Order } from '../api';
import { OrderCard } from './OrderCard';

interface OrderColumnProps {
  title: string;
  orders: Order[];
  timeZone: string;
}

export function OrderColumn({ title, orders, timeZone }: OrderColumnProps) {
  return (
    <section aria-label={title} className="flex min-w-0 flex-col gap-2 rounded-lg bg-muted/60 p-2">
      <h2 className="flex justify-between text-sm font-semibold">
        {title}
        <span className="text-muted-foreground">{orders.length}</span>
      </h2>
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} timeZone={timeZone} />
      ))}
    </section>
  );
}
