import type { ColumnDef } from '@tanstack/react-table';
import { formatDuration } from '@/lib/format';
import type { LiveDriver } from '../api';
import { waitingMinutes } from '../driver.rules';
import { DriverName } from './DriverName';
import { WorkStatusBadge } from './WorkStatusBadge';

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
        {/* Di HP cukup platnya, supaya status dan zona tetap kebagian tempat. */}
        <p className="whitespace-nowrap text-muted-foreground">
          <span className="hidden sm:inline">{row.original.vehicle} · </span>
          {row.original.plate}
        </p>
      </>
    ),
  },
  { header: 'Status', cell: ({ row }) => <WorkStatusBadge status={row.original.workStatus} /> },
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
