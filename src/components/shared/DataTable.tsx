import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type Cell,
  type ColumnDef,
  type HeaderGroup,
} from '@tanstack/react-table';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface DataTableProps<Row> {
  columns: ColumnDef<Row>[];
  data: Row[];
  emptyMessage: string;
}

/** Isian sebuah baris mengikuti datanya, bukan urutannya, saat daftar disaring. */
const rowId = (row: unknown, index: number): string =>
  typeof row === 'object' && row !== null && 'id' in row ? String(row.id) : String(index);

/**
 * Fungsi sel dipanggil biasa, bukan sebagai komponen (`flexRender`): kolom yang dibuat ulang tidak
 * boleh memasang ulang isinya, karena fokus dan dialog di dalam sel akan hilang. Akibatnya fungsi
 * sel tidak boleh memakai hook; taruh hook di komponen yang dikembalikannya.
 */
function contentOf<Row>(cell: Cell<Row, unknown>): ReactNode {
  const template = cell.column.columnDef.cell;
  return typeof template === 'function' ? (template(cell.getContext()) as ReactNode) : template;
}

function TableHead<Row>({ groups }: { groups: HeaderGroup<Row>[] }) {
  return (
    <thead className="bg-muted/60 text-left text-muted-foreground">
      {groups.map((group) => (
        <tr key={group.id}>
          {group.headers.map((header) => (
            <th
              key={header.id}
              className={cn(
                'px-3 py-2.5 font-medium whitespace-nowrap sm:px-4',
                header.column.columnDef.meta?.className,
              )}
            >
              {flexRender(header.column.columnDef.header, header.getContext())}
            </th>
          ))}
        </tr>
      ))}
    </thead>
  );
}

export function DataTable<Row>({ columns, data, emptyMessage }: DataTableProps<Row>) {
  // Peringatan ini khusus React Compiler (tidak dipakai): TanStack Table tidak bisa dimemoisasi.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    columns,
    data,
    getRowId: rowId,
    getCoreRowModel: getCoreRowModel(),
  });
  if (data.length === 0) {
    return (
      <p className="rounded-xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-xs">
      <table className="w-full text-sm">
        <TableHead groups={table.getHeaderGroups()} />
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="border-t">
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={cn(
                    'px-3 py-3 align-middle sm:px-4',
                    cell.column.columnDef.meta?.className,
                  )}
                >
                  {contentOf(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
