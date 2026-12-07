import type { ColumnDef } from '@tanstack/react-table';
import { ActionDialog } from '@/components/shared/ActionDialog';
import { formatDistance } from '@/lib/format';
import type { Distance, Landmark } from '../api';
import type { DistanceRow } from '../distance.rules';
import { CorrectionForm } from './CorrectionForm';

function describe(distance: Distance | undefined): string {
  if (!distance) return 'Belum ada';
  const text = formatDistance(distance.meters);
  return distance.isManual ? `${text} manual` : text;
}

export function distanceColumns(origin: Landmark): ColumnDef<DistanceRow>[] {
  return [
    { id: 'target', header: 'Tujuan', cell: ({ row }) => row.original.target.name },
    { id: 'outbound', header: 'Pergi', cell: ({ row }) => describe(row.original.outbound) },
    { id: 'inbound', header: 'Pulang', cell: ({ row }) => describe(row.original.inbound) },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => (
        <ActionDialog
          triggerLabel="Koreksi"
          triggerVariant="outline"
          title={`${origin.name} → ${row.original.target.name}`}
          description="Koreksi manual tidak tertimpa saat jarak dihitung ulang."
        >
          {(close) => (
            <CorrectionForm fromId={origin.id} toId={row.original.target.id} onDone={close} />
          )}
        </ActionDialog>
      ),
    },
  ];
}
