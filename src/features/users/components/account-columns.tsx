import type { ColumnDef } from '@tanstack/react-table';
import { WIDE_ONLY } from '@/components/shared/table-meta';
import type { Account } from '../api';
import { ROLE_LABELS } from '../schemas';
import { AccountActions } from './AccountActions';
import { AccountName } from './AccountName';

export const accountColumns: ColumnDef<Account>[] = [
  {
    id: 'username',
    header: 'Username',
    meta: WIDE_ONLY,
    cell: ({ row }) => row.original.username,
  },
  { id: 'name', header: 'Nama', cell: ({ row }) => <AccountName account={row.original} /> },
  {
    id: 'role',
    header: 'Peran',
    meta: WIDE_ONLY,
    cell: ({ row }) => ROLE_LABELS[row.original.role],
  },
  {
    id: 'dispatch',
    header: 'Dispatch manual',
    meta: WIDE_ONLY,
    // OWNER selalu boleh (PRD 4), walau kolom izinnya hanya berlaku untuk ADMIN.
    cell: ({ row }) =>
      row.original.role === 'OWNER' || row.original.canManualDispatch ? 'Ya' : 'Tidak',
  },
  {
    id: 'status',
    header: 'Status',
    meta: WIDE_ONLY,
    cell: ({ row }) => (row.original.isActive ? 'Aktif' : 'Nonaktif'),
  },
  { id: 'actions', header: 'Aksi', cell: ({ row }) => <AccountActions account={row.original} /> },
];
