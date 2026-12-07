import type { ColumnDef } from '@tanstack/react-table';
import { formatDuration } from '@/lib/format';
import type { LiveDriver } from '../api';
import { waitingMinutes, WORK_STATUS_LABEL } from '../driver.rules';
import { DriverName } from './DriverName';

const zoneText = ({ zone, headingToZone }: LiveDriver): string => {
  if (!zone) return '–';
  const name = `${zone.code} · ${zone.name}`;
  return headingToZone ? `Menuju ${name}` : name;
};

export const liveDriverColumns = (now: number): ColumnDef<LiveDriver>[] => [
  {
    header: 'Driver',
    cell: ({ row }) => (
      <>
        <DriverName id={row.original.id} name={row.original.name} />
        <p className="text-muted-foreground">
          {row.original.vehicle} · {row.original.plate}
        </p>
      </>
    ),
  },
  { header: 'Status', cell: ({ row }) => WORK_STATUS_LABEL[row.original.workStatus] },
  { header: 'Zona', cell: ({ row }) => zoneText(row.original) },
  {
    header: 'Menunggu',
    cell: ({ row }) => {
      const minutes = waitingMinutes(row.original, now);
      return minutes === null ? '–' : formatDuration(minutes);
    },
  },
  { header: 'Order hari ini', cell: ({ row }) => row.original.todayOrders },
];
