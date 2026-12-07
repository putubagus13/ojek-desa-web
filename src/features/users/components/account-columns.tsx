import type { ColumnDef } from '@tanstack/react-table';
import type { Account } from '../api';
import { ROLE_LABELS } from '../schemas';
import { AccountActions } from './AccountActions';

export const accountColumns: ColumnDef<Account>[] = [
  { id: 'username', header: 'Username', cell: ({ row }) => row.original.username },
  { id: 'name', header: 'Nama', cell: ({ row }) => row.original.name },
  { id: 'role', header: 'Peran', cell: ({ row }) => ROLE_LABELS[row.original.role] },
  {
    id: 'dispatch',
    header: 'Dispatch manual',
    // OWNER selalu boleh (PRD 4), walau kolom izinnya hanya berlaku untuk ADMIN.
    cell: ({ row }) =>
      row.original.role === 'OWNER' || row.original.canManualDispatch ? 'Ya' : 'Tidak',
  },
  {
    id: 'status',
    header: 'Status',
    cell: ({ row }) => (row.original.isActive ? 'Aktif' : 'Nonaktif'),
  },
  { id: 'actions', header: 'Aksi', cell: ({ row }) => <AccountActions account={row.original} /> },
];
