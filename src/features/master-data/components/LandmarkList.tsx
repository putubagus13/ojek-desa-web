import type { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/shared/DataTable';
import type { Landmark } from '../api';
import { formatCoordinates } from '../coordinates';
import { LandmarkActions } from './LandmarkActions';

interface LandmarkListProps {
  landmarks: Landmark[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const columnsFor = ({ selectedId, onSelect }: LandmarkListProps): ColumnDef<Landmark>[] => [
  {
    id: 'name',
    header: 'Nama',
    cell: ({ row }) => (
      <>
        <button
          type="button"
          aria-pressed={row.original.id === selectedId}
          onClick={() => onSelect(row.original.id)}
          className="cursor-pointer text-left font-medium text-primary hover:underline aria-pressed:underline"
        >
          {row.original.name}
        </button>
        {/* Di HP koordinat disembunyikan; peta sudah menunjukkan letaknya. */}
        <p className="hidden text-xs text-muted-foreground sm:block">
          {formatCoordinates(row.original)}
        </p>
      </>
    ),
  },
  { id: 'zone', header: 'Zona', cell: ({ row }) => row.original.zoneCode },
  { id: 'actions', header: 'Aksi', cell: ({ row }) => <LandmarkActions landmark={row.original} /> },
];

export function LandmarkList(props: LandmarkListProps) {
  return (
    <DataTable
      columns={columnsFor(props)}
      data={props.landmarks}
      emptyMessage="Tidak ada patokan yang cocok."
    />
  );
}
