import { cn } from '@/lib/utils';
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
              className="w-full rounded-t-[4px] bg-primary group-hover:bg-primary/70"
              style={{ height: `${(orders / max) * 100}%` }}
            />
            <span
              className={cn(
                'pointer-events-none absolute bottom-full z-10 hidden rounded-md border bg-card px-2 py-1 text-xs whitespace-nowrap shadow-md group-hover:block',
                // Membuka ke arah dalam supaya tidak keluar layar di jam-jam tepi.
                hour < hours.length / 2 ? 'left-0' : 'right-0',
              )}
            >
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
