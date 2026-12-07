import type { OrderDetail } from '../api';
import { useCanWriteOrders, useRateOrder } from '../hooks';
import { RATING_SCALE } from '../order.rules';
import { RatingStars } from './RatingStars';

/** Penilaian yang disampaikan customer lewat WhatsApp, diisi admin; boleh dikoreksi. */
export function OrderRating({ order }: { order: OrderDetail }) {
  const canWrite = useCanWriteOrders();
  const rate = useRateOrder();
  const text =
    order.rating === null ? 'Belum dinilai' : `${order.rating} dari ${RATING_SCALE.length}`;

  return (
    <section aria-label="Rating customer" className="flex flex-col gap-1 rounded-lg border p-3">
      <h3 className="text-sm font-semibold">Rating customer</h3>
      {canWrite && (
        <RatingStars
          rating={order.rating}
          disabled={rate.isPending}
          onRate={(rating) => rate.mutate({ id: order.id, rating })}
        />
      )}
      <p className="text-sm text-muted-foreground">{text}</p>
    </section>
  );
}
