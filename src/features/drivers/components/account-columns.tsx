import type { ColumnDef } from '@tanstack/react-table';
import { Link } from 'react-router';
import type { Driver } from '../api';
import { AccountStatusBadge } from './AccountStatusBadge';
import { WorkStatusBadge } from './WorkStatusBadge';

export const driverAccountColumns: ColumnDef<Driver>[] = [
  {
    header: 'Nama',
    cell: ({ row }) => (
      <Link to={`/drivers/${row.original.id}`} className="font-medium text-primary hover:underline">
        {row.original.name}
      </Link>
    ),
  },
  { header: 'Nomor WA', cell: ({ row }) => row.original.phone },
  { header: 'Motor', cell: ({ row }) => `${row.original.vehicle} · ${row.original.plate}` },
  {
    header: 'Status akun',
    cell: ({ row }) => <AccountStatusBadge status={row.original.accountStatus} />,
  },
  {
    header: 'Status kerja',
    cell: ({ row }) => <WorkStatusBadge status={row.original.workStatus} />,
  },
];
