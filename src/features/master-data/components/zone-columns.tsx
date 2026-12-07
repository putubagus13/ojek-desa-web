import type { ColumnDef } from '@tanstack/react-table';
import type { Zone } from '../api';
import { ZoneActions } from './ZoneActions';

export function zoneColumns(zones: Zone[]): ColumnDef<Zone>[] {
  const codeOf = new Map(zones.map((zone) => [zone.id, zone.code]));
  return [
    { id: 'code', header: 'Kode', cell: ({ row }) => row.original.code },
    { id: 'name', header: 'Nama', cell: ({ row }) => row.original.name },
    {
      id: 'neighbors',
      header: 'Tetangga',
      cell: ({ row }) => row.original.neighborIds.map((id) => codeOf.get(id)).join(', ') || '—',
    },
    { id: 'landmarks', header: 'Patokan', cell: ({ row }) => row.original.landmarkCount },
    { id: 'actions', header: 'Aksi', cell: ({ row }) => <ZoneActions zone={row.original} /> },
  ];
}
