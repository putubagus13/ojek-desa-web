import type { ColumnDef } from '@tanstack/react-table';
import { WIDE_ONLY } from '@/components/shared/table-meta';
import { formatDateTime } from '@/lib/format';
import type { AuditEntry } from '../api';
import { AuditAction } from './AuditAction';

export const auditColumns = (
  timeZone: string,
  actorName: (userId: string | null) => string,
): ColumnDef<AuditEntry>[] => [
  {
    id: 'time',
    header: 'Waktu',
    cell: ({ row }) => formatDateTime(row.original.createdAt, timeZone),
  },
  {
    id: 'actor',
    header: 'Siapa',
    meta: WIDE_ONLY,
    cell: ({ row }) => actorName(row.original.userId),
  },
  {
    id: 'action',
    header: 'Aksi',
    cell: ({ row }) => <AuditAction entry={row.original} actor={actorName(row.original.userId)} />,
  },
  { id: 'reason', header: 'Alasan', meta: WIDE_ONLY, cell: ({ row }) => row.original.reason },
];
