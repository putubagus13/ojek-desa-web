import type { ColumnDef } from '@tanstack/react-table';
import { formatDateTime, formatDuration } from '@/lib/format';
import type { Shift } from '../api';

const EMPTY = '—';

function noteOf(shift: Shift): string {
  const forced = shift.summary?.forceEnded;
  const parts = [shift.handoverNote, forced && `Ditutup paksa: ${forced.reason}`];
  return parts.filter(Boolean).join(' · ') || EMPTY;
}

export function shiftColumns(timeZone: string): ColumnDef<Shift>[] {
  const time = (iso: string | null): string => (iso ? formatDateTime(iso, timeZone) : EMPTY);
  return [
    { id: 'admin', header: 'Admin', cell: ({ row }) => row.original.adminName },
    { id: 'start', header: 'Mulai', cell: ({ row }) => time(row.original.startedAt) },
    { id: 'end', header: 'Selesai', cell: ({ row }) => time(row.original.endedAt) },
    {
      id: 'duration',
      header: 'Durasi',
      cell: ({ row }) => {
        const { summary } = row.original;
        return summary ? formatDuration(summary.durationMinutes) : EMPTY;
      },
    },
    { id: 'note', header: 'Catatan', cell: ({ row }) => noteOf(row.original) },
    { id: 'read', header: 'Dibaca', cell: ({ row }) => time(row.original.handoverReadAt) },
  ];
}
