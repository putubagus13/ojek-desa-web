import { RoundProgress } from '@/features/dispatch/components/RoundProgress';
import { ScheduledDispatchNotice } from '@/features/dispatch/components/ScheduledDispatchNotice';
import { SERVICES } from '@/features/tariff/schemas';
import { formatDistance, formatRupiah, formatShortTime } from '@/lib/format';
import type { OrderDetail } from '../api';
import { STATUS_LABEL } from '../order.rules';
import { OrderAlert } from './OrderAlert';
import { OrderTags } from './OrderTags';

function rowsOf(order: OrderDetail, timeZone: string): [label: string, value: string][] {
  const { driver, driverPhone } = order;
  const rows: [string, string | null][] = [
    ['Layanan', SERVICES[order.service]],
    ['Rute', `${order.pickup.text} → ${order.drop.text}`],
    ['Tarif', `${formatDistance(order.distanceMeters)} · ${formatRupiah(order.fare)}`],
    ['Jadwal jemput', order.scheduledAt && formatShortTime(order.scheduledAt, timeZone)],
    ['Perkiraan belanja', order.estPurchase === null ? null : formatRupiah(order.estPurchase)],
    ['Catatan', order.note],
    // Nomor driver untuk ditelepon bila bot bermasalah (PRD 7).
    ['Driver', driver && [driver.name, driver.plate, driverPhone].filter(Boolean).join(' · ')],
    ['Alasan batal', order.cancelReason],
    ['Dibuat oleh', order.createdBy.name],
  ];
  return rows.filter((row): row is [string, string] => Boolean(row[1]));
}

export function OrderSummary({ order, timeZone }: { order: OrderDetail; timeZone: string }) {
  return (
    <section aria-label="Rincian" className="flex flex-col gap-2">
      <p className="font-semibold">{STATUS_LABEL[order.status]}</p>
      <OrderAlert alert={order.alert} className="text-sm" />
      <OrderTags order={order} timeZone={timeZone} />
      {order.round && <RoundProgress round={order.round} />}
      {order.scheduledAt && <ScheduledDispatchNotice order={order} timeZone={timeZone} />}
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        {rowsOf(order, timeZone).map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
