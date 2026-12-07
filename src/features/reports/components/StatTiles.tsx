import { formatRupiah } from '@/lib/format';
import type { DailyReport } from '../api';

/** Angka utama hari itu; angka tunggal tidak perlu grafik. */
export function StatTiles({ totals }: { totals: DailyReport['totals'] }) {
  const tiles: [label: string, value: string | number][] = [
    ['Order', totals.orders],
    ['Selesai', totals.completed],
    ['Batal', totals.cancelled],
    ['Masih berjalan', totals.inProgress],
    ['Tarif order selesai', formatRupiah(totals.completedFare)],
  ];

  return (
    <ul aria-label="Ringkasan" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {tiles.map(([label, value]) => (
        <li key={label} className="rounded-xl border bg-card p-4 shadow-xs last:max-sm:col-span-2">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold">{value}</p>
        </li>
      ))}
    </ul>
  );
}
