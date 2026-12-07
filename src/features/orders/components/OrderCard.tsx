import { Link } from 'react-router';
import { RoundProgress } from '@/features/dispatch/components/RoundProgress';
import { SERVICES } from '@/features/tariff/schemas';
import { formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Order } from '../api';
import { formatOrderNumber } from '../order.rules';
import { OrderAlert } from './OrderAlert';
import { OrderTags } from './OrderTags';
import { StatusTimer } from './StatusTimer';

export function OrderCard({ order, timeZone }: { order: Order; timeZone: string }) {
  const number = formatOrderNumber(order.dailyNumber);

  return (
    <article
      aria-label={`Order ${number}`}
      className={cn(
        'relative flex flex-col gap-1 rounded-md border bg-card p-2 text-sm shadow-xs',
        order.alert && 'border-destructive',
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-semibold">{number}</span>
        <StatusTimer since={order.statusChangedAt} late={order.alert !== null} />
      </div>
      <p className="text-xs text-muted-foreground">{SERVICES[order.service]}</p>
      <p className="font-medium break-words">{order.customer.name ?? order.customer.phone}</p>
      <p className="break-words">
        {order.pickup.text} → {order.drop.text}
      </p>
      <p>{formatRupiah(order.fare)}</p>
      {order.driver && (
        <p className="break-words">
          {order.driver.name} · {order.driver.plate}
        </p>
      )}
      <OrderTags order={order} timeZone={timeZone} />
      {order.round && <RoundProgress round={order.round} />}
      <OrderAlert alert={order.alert} className="text-xs" />
      {/* Seluruh kartu bisa diklik. */}
      <Link
        to={`/orders/${order.id}`}
        aria-label={`Detail order ${number}`}
        className="absolute inset-0 rounded-md focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
    </article>
  );
}
