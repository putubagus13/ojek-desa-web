import type { ColumnDef } from '@tanstack/react-table';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataTable } from './DataTable';

/** Kolom sengaja dibuat ulang tiap render, seperti kolom yang bergantung pada jam atau pilihan. */
const columnsFor = (note: string): ColumnDef<{ id: string }>[] => [
  { header: 'Isi', cell: ({ row }) => <input aria-label={`${row.original.id} ${note}`} /> },
];

const table = (note: string) => (
  <DataTable columns={columnsFor(note)} data={[{ id: 'baris' }]} emptyMessage="Kosong" />
);

describe('DataTable', () => {
  it('tidak memasang ulang isi sel saat kolom dibuat ulang', async () => {
    const view = render(table('satu'));
    const input = screen.getByRole('textbox');
    await userEvent.type(input, 'tetap');

    view.rerender(table('dua'));

    expect(screen.getByRole('textbox')).toBe(input);
    expect(input).toHaveValue('tetap');
    expect(input).toHaveFocus();
  });
});
