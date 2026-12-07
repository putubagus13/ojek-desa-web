import type { ColumnDef } from '@tanstack/react-table';
import { WIDE_ONLY } from '@/components/shared/table-meta';
import type { DriverRow } from '../api';
import { formatRating, formatSeconds } from '../report.rules';
import { DriverReportName } from './DriverReportName';

export const driverReportColumns: ColumnDef<DriverRow>[] = [
  { id: 'name', header: 'Driver', cell: ({ row }) => <DriverReportName driver={row.original} /> },
  { id: 'orders', header: 'Order', cell: ({ row }) => row.original.orders },
  { id: 'completed', header: 'Selesai', cell: ({ row }) => row.original.completed },
  {
    id: 'cancelled',
    header: 'Batal oleh driver',
    meta: WIDE_ONLY,
    cell: ({ row }) => row.original.cancelledByDriver,
  },
  {
    id: 'rating',
    header: 'Rating',
    cell: ({ row }) => formatRating(row.original.ratingAverage, row.original.ratingCount),
  },
  {
    id: 'response',
    header: 'Rata-rata respons',
    meta: WIDE_ONLY,
    cell: ({ row }) => formatSeconds(row.original.avgResponseSec),
  },
];
