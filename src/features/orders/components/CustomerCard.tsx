import { Link } from 'react-router';
import { CustomerForm } from '@/features/customers/components/CustomerForm';
import { useCustomerLookup } from '@/features/customers/hooks';
import { formatRupiah, formatShortTime } from '@/lib/format';
import type { OrderDetail } from '../api';
import { useCustomerOrders } from '../hooks';
import { formatOrderNumber, STATUS_LABEL } from '../order.rules';

interface PastOrdersProps {
  customerId: string;
  currentId: string;
  timeZone: string;
}

function PastOrders({ customerId, currentId, timeZone }: PastOrdersProps) {
  const orders = useCustomerOrders(customerId);
  const others = orders.data?.items.filter((item) => item.id !== currentId) ?? [];
  if (others.length === 0) return null;

  return (
    <div className="flex flex-col gap-1 text-sm">
      <p className="text-muted-foreground">Order sebelumnya</p>
      {others.map((item) => (
        <Link key={item.id} to={`/orders/${item.id}`} className="underline">
          {formatOrderNumber(item.dailyNumber)} · {formatShortTime(item.createdAt, timeZone)} ·{' '}
          {STATUS_LABEL[item.status]} · {formatRupiah(item.fare)}
        </Link>
      ))}
    </div>
  );
}

export function CustomerCard({ order, timeZone }: { order: OrderDetail; timeZone: string }) {
  const { customer } = order;
  const { match } = useCustomerLookup(customer.phone);

  return (
    <section aria-label="Customer" className="flex flex-col gap-3 rounded-md border p-3">
      <h3 className="font-semibold">
        {customer.name ?? 'Tanpa nama'} · {customer.phone}
      </h3>
      {match && <CustomerForm customer={match} />}
      <PastOrders customerId={customer.id} currentId={order.id} timeZone={timeZone} />
    </section>
  );
}
