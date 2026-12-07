import { formatShortTime } from '@/lib/format';
import type { OrderEvent } from '../api';
import { useOrderEvents } from '../hooks';
import { STATUS_LABEL } from '../order.rules';

const ACTOR_FALLBACK: Record<OrderEvent['actorType'], string> = {
  ADMIN: 'Admin',
  DRIVER: 'Driver',
  BOT: 'Bot',
  SYSTEM: 'Sistem',
};

export function OrderHistory({ orderId, timeZone }: { orderId: string; timeZone: string }) {
  const events = useOrderEvents(orderId);

  return (
    <section aria-label="Riwayat" className="flex flex-col gap-2">
      <h3 className="font-semibold">Riwayat</h3>
      <ol className="flex flex-col gap-2 text-sm">
        {events.data?.map((event) => (
          <li key={event.id} className="border-l-2 pl-3">
            <p className="text-muted-foreground">
              {formatShortTime(event.createdAt, timeZone)} ·{' '}
              {event.actor?.name ?? ACTOR_FALLBACK[event.actorType]} ·{' '}
              {STATUS_LABEL[event.toStatus]}
            </p>
            {event.note && <p className="break-words">{event.note}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
