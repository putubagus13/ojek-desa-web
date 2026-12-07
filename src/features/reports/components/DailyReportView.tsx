import { STATUS_LABEL, type OrderStatus } from '@/features/orders/order.rules';
import { SERVICES } from '@/features/tariff/schemas';
import type { DailyReport } from '../api';
import { BarList } from './BarList';
import { HourCard } from './HourCard';
import { StatTiles } from './StatTiles';

export function DailyReportView({ report }: { report: DailyReport }) {
  const statuses = Object.entries(STATUS_LABEL) as [OrderStatus, string][];

  return (
    <>
      <StatTiles totals={report.totals} />
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <BarList
          title="Per status"
          rows={statuses.map(([key, label]) => ({ label, value: report.byStatus[key] ?? 0 }))}
        />
        <BarList
          title="Per layanan"
          rows={Object.entries(SERVICES).map(([key, label]) => ({
            label,
            value: report.byService[key] ?? 0,
          }))}
        />
        <BarList
          title="Per zona jemput"
          rows={report.byZone.map((zone) => ({
            label: `${zone.code} · ${zone.name}`,
            value: zone.orders,
          }))}
        />
        <HourCard hours={report.byHour} />
      </div>
    </>
  );
}
