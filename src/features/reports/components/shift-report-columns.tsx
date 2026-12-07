import type { ColumnDef } from '@tanstack/react-table';
import { WIDE_ONLY } from '@/components/shared/table-meta';
import { formatShortTime } from '@/lib/format';
import type { ShiftRow } from '../api';
import { formatSeconds } from '../report.rules';

const period = (shift: ShiftRow, timeZone: string): string =>
  `${formatShortTime(shift.startedAt, timeZone)} – ${
    shift.endedAt ? formatShortTime(shift.endedAt, timeZone) : 'berjalan'
  }`;

export const shiftReportColumns = (timeZone: string): ColumnDef<ShiftRow>[] => [
  {
    id: 'admin',
    header: 'Admin',
    cell: ({ row }) => (
      <>
        <p className="font-medium">{row.original.user.name}</p>
        <p className="text-xs text-muted-foreground">{period(row.original, timeZone)}</p>
      </>
    ),
  },
  { id: 'created', header: 'Order dibuat', cell: ({ row }) => row.original.ordersCreated },
  {
    id: 'confirmed',
    header: 'Dikonfirmasi',
    meta: WIDE_ONLY,
    cell: ({ row }) => row.original.confirmedOrders,
  },
  {
    id: 'average',
    header: 'Rata-rata konfirmasi',
    cell: ({ row }) => formatSeconds(row.original.avgConfirmSec),
  },
  { id: 'slow', header: 'Lambat', cell: ({ row }) => row.original.slowConfirmations },
];
