import type { OrderDetail } from '../api';
import { CustomerCard } from './CustomerCard';
import { OrderActionBar } from './OrderActionBar';
import { OrderHistory } from './OrderHistory';
import { OrderMessages } from './OrderMessages';
import { OrderRating } from './OrderRating';
import { OrderSummary } from './OrderSummary';

export function OrderDetailBody({ order, timeZone }: { order: OrderDetail; timeZone: string }) {
  return (
    <>
      <OrderSummary order={order} timeZone={timeZone} />
      <OrderActionBar order={order} timeZone={timeZone} />
      <OrderMessages orderId={order.id} customerPhone={order.customer.phone} />
      {order.status === 'COMPLETED' && <OrderRating order={order} />}
      <CustomerCard order={order} timeZone={timeZone} />
      <OrderHistory orderId={order.id} timeZone={timeZone} />
    </>
  );
}
