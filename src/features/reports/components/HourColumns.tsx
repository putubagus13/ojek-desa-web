import type { DailyReport } from '../api';
import { hourLabel } from './hour-label';

/** Jarak antar label sumbu; 24 label berdesakan di HP. */
const LABEL_EVERY = 6;

/** Batang tegak 24 jam; keterangan per batang muncul saat disorot atau difokus. */
export function HourColumns({ hours }: { hours: DailyReport['byHour'] }) {
  const max = Math.max(1, ...hours.map((item) => item.orders));

  return (
    <div aria-hidden className="flex flex-col gap-1">
      <p className="text-xs text-muted-foreground">Tertinggi: {max} order dalam satu jam</p>
      <div className="flex h-36 items-end gap-0.5 border-b">
        {hours.map(({ hour, orders }) => (
          <div key={hour} className="group relative flex h-full flex-1 items-end">
            <div
              className="w-full rounded-t-sm bg-primary group-hover:bg-primary/70"
              style={{ height: `${(orders / max) * 100}%` }}
            />
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 hidden -translate-x-1/2 rounded-md border bg-card px-2 py-1 text-xs whitespace-nowrap shadow-md group-hover:block">
              {hourLabel(hour)} · {orders} order
            </span>
          </div>
        ))}
      </div>
      <div className="flex gap-0.5 text-xs text-muted-foreground">
        {hours.map(({ hour }) => (
          <span key={hour} className="flex-1 whitespace-nowrap">
            {hour % LABEL_EVERY === 0 ? hourLabel(hour) : ''}
          </span>
        ))}
      </div>
    </div>
  );
}
