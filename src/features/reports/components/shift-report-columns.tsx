import type { ColumnDef } from '@tanstack/react-table';
import { WIDE_ONLY } from '@/components/shared/table-meta';
import type { ShiftRow } from '../api';
import { formatSeconds } from '../report.rules';
import { ShiftAdminName } from './ShiftAdminName';

export const shiftReportColumns = (timeZone: string): ColumnDef<ShiftRow>[] => [
  {
    id: 'admin',
    header: 'Admin',
    cell: ({ row }) => <ShiftAdminName shift={row.original} timeZone={timeZone} />,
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
    meta: WIDE_ONLY,
    cell: ({ row }) => formatSeconds(row.original.avgConfirmSec),
  },
  { id: 'slow', header: 'Lambat', cell: ({ row }) => row.original.slowConfirmations },
];
