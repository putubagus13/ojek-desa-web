import type { ColumnDef } from '@tanstack/react-table';
import { WIDE_ONLY } from '@/components/shared/table-meta';
import type { Zone } from '../api';
import { ZoneActions } from './ZoneActions';
import { ZoneName } from './ZoneName';

export function zoneColumns(zones: Zone[]): ColumnDef<Zone>[] {
  const codeOf = new Map(zones.map((zone) => [zone.id, zone.code]));
  const neighborsOf = (zone: Zone) =>
    zone.neighborIds.map((id) => codeOf.get(id)).join(', ') || '—';
  return [
    { id: 'code', header: 'Kode', cell: ({ row }) => row.original.code },
    {
      id: 'name',
      header: 'Nama',
      cell: ({ row }) => <ZoneName zone={row.original} neighbors={neighborsOf(row.original)} />,
    },
    {
      id: 'neighbors',
      header: 'Tetangga',
      meta: WIDE_ONLY,
      cell: ({ row }) => neighborsOf(row.original),
    },
    {
      id: 'landmarks',
      header: 'Patokan',
      meta: WIDE_ONLY,
      cell: ({ row }) => row.original.landmarkCount,
    },
    { id: 'actions', header: 'Aksi', cell: ({ row }) => <ZoneActions zone={row.original} /> },
  ];
}
