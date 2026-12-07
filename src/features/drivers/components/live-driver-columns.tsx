import type { ColumnDef } from '@tanstack/react-table';
import { WIDE_ONLY } from '@/components/shared/table-meta';
import { formatDuration } from '@/lib/format';
import type { LiveDriver } from '../api';
import { waitingMinutes, zoneText } from '../driver.rules';
import { DriverName } from './DriverName';
import { DriverPhoneDetails } from './DriverPhoneDetails';
import { WorkStatusBadge } from './WorkStatusBadge';

const waitingText = (driver: LiveDriver, now: number): string => {
  const minutes = waitingMinutes(driver, now);
  return minutes === null ? '–' : formatDuration(minutes);
};

export const liveDriverColumns = (now: number): ColumnDef<LiveDriver>[] => [
  {
    header: 'Driver',
    cell: ({ row }) => (
      <>
        <DriverName id={row.original.id} name={row.original.name} />
        <p className="whitespace-nowrap text-muted-foreground">
          <span className="hidden sm:inline">{row.original.vehicle} · </span>
          {row.original.plate}
        </p>
        <DriverPhoneDetails driver={row.original} now={now} />
      </>
    ),
  },
  { header: 'Status', cell: ({ row }) => <WorkStatusBadge status={row.original.workStatus} /> },
  { header: 'Zona', meta: WIDE_ONLY, cell: ({ row }) => zoneText(row.original) },
  { header: 'Menunggu', meta: WIDE_ONLY, cell: ({ row }) => waitingText(row.original, now) },
  { header: 'Order hari ini', meta: WIDE_ONLY, cell: ({ row }) => row.original.todayOrders },
];
