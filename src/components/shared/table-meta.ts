import type { RowData } from '@tanstack/react-table';

declare module '@tanstack/react-table' {
  // Parameter tipe wajib sama persis dengan deklarasi aslinya, walau tidak dipakai.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Kelas untuk judul dan isi kolom ini. */
    className?: string;
  }
}

/** Kolom yang disembunyikan di HP; isinya perlu ditampilkan di kolom lain. */
export const WIDE_ONLY = { className: 'hidden sm:table-cell' };
