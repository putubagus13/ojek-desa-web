import type { ColumnDef } from '@tanstack/react-table';
import { Link } from 'react-router';
import type { Driver } from '../api';
import { ACCOUNT_STATUS_LABEL, WORK_STATUS_LABEL } from '../driver.rules';

export const driverAccountColumns: ColumnDef<Driver>[] = [
  {
    header: 'Nama',
    cell: ({ row }) => (
      <Link to={`/drivers/${row.original.id}`} className="font-medium underline underline-offset-2">
        {row.original.name}
      </Link>
    ),
  },
  { header: 'Nomor WA', cell: ({ row }) => row.original.phone },
  { header: 'Motor', cell: ({ row }) => `${row.original.vehicle} · ${row.original.plate}` },
  { header: 'Status akun', cell: ({ row }) => ACCOUNT_STATUS_LABEL[row.original.accountStatus] },
  { header: 'Status kerja', cell: ({ row }) => WORK_STATUS_LABEL[row.original.workStatus] },
];
