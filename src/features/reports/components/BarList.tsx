import { SectionCard } from '@/components/shared/SectionCard';

export interface BarRow {
  label: string;
  value: number;
}

/**
 * Batang mendatar untuk satu deret: satu warna, nilai tertulis di ujung, tanpa legenda. Bentuknya
 * tabel, sehingga angkanya terbaca juga tanpa melihat batang.
 */
export function BarList({ title, rows }: { title: string; rows: BarRow[] }) {
  const max = Math.max(1, ...rows.map((row) => row.value));

  return (
    <SectionCard title={title}>
      {rows.length === 0 && <p className="text-sm text-muted-foreground">Belum ada order.</p>}
      <table aria-label={title} className="w-full text-sm">
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row" className="w-2/5 py-1.5 pr-3 text-left font-normal">
                {row.label}
              </th>
              <td className="py-1.5">
                <div className="flex items-center gap-2">
                  <span aria-hidden className="flex-1">
                    <span
                      className="block h-3 rounded-r-[4px] bg-primary"
                      style={{ width: `${(row.value / max) * 100}%` }}
                    />
                  </span>
                  <span className="w-8 text-right tabular-nums">{row.value}</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </SectionCard>
  );
}
