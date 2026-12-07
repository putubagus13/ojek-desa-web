import { SectionCard } from '@/components/shared/SectionCard';
import type { DailyReport } from '../api';
import { hourLabel } from './hour-label';
import { HourColumns } from './HourColumns';

/** Grafik per jam beserta tabelnya untuk dibaca angkanya satu per satu. */
export function HourCard({ hours }: { hours: DailyReport['byHour'] }) {
  const busy = hours.filter((item) => item.orders > 0);

  return (
    <SectionCard title="Order per jam" className="lg:col-span-3">
      <HourColumns hours={hours} />
      <details>
        <summary className="cursor-pointer text-sm text-muted-foreground">
          Lihat sebagai tabel
        </summary>
        <table aria-label="Order per jam" className="mt-2 text-sm">
          <tbody>
            {busy.map(({ hour, orders }) => (
              <tr key={hour}>
                <th scope="row" className="pr-4 text-left font-normal">
                  {hourLabel(hour)}
                </th>
                <td className="text-right tabular-nums">{orders}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </SectionCard>
  );
}
