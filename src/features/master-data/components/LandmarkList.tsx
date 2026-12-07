import type { ColumnDef } from '@tanstack/react-table';
import { useState } from 'react';
import { DataTable } from '@/components/shared/DataTable';
import { Input } from '@/components/ui/input';
import type { Landmark } from '../api';
import { formatCoordinates } from '../coordinates';
import { LandmarkActions } from './LandmarkActions';
import { ZoneSelect } from './ZoneSelect';

const columns: ColumnDef<Landmark>[] = [
  { id: 'name', header: 'Nama', cell: ({ row }) => row.original.name },
  { id: 'zone', header: 'Zona', cell: ({ row }) => row.original.zoneCode },
  { id: 'coordinates', header: 'Koordinat', cell: ({ row }) => formatCoordinates(row.original) },
  { id: 'actions', header: 'Aksi', cell: ({ row }) => <LandmarkActions landmark={row.original} /> },
];

/** Daftar patokan tidak berpaginasi di API, jadi disaring di sini. */
export function LandmarkList({ landmarks }: { landmarks: Landmark[] }) {
  const [zoneId, setZoneId] = useState('');
  const [search, setSearch] = useState('');
  const needle = search.trim().toLowerCase();
  const shown = landmarks.filter(
    (item) => (!zoneId || item.zoneId === zoneId) && item.name.toLowerCase().includes(needle),
  );

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <ZoneSelect
          aria-label="Saring zona"
          emptyLabel="Semua zona"
          className="w-48"
          value={zoneId}
          onChange={(event) => setZoneId(event.target.value)}
        />
        <Input
          aria-label="Cari patokan"
          placeholder="Cari patokan"
          className="max-w-xs"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <DataTable columns={columns} data={shown} emptyMessage="Tidak ada patokan yang cocok." />
    </section>
  );
}
