import { TONE_DOT, type Tone } from '@/components/shared/tones';
import { cn } from '@/lib/utils';
import { WORK_STATUS_LABEL, WORK_STATUS_TONE, type WorkStatus } from '../driver.rules';

interface DriverStatusSummaryProps {
  counts: Record<WorkStatus, number>;
  /** String kosong berarti semua status. */
  selected: string;
  onSelect: (status: string) => void;
}

function tilesOf(counts: Record<WorkStatus, number>) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const all = { status: '', label: 'Semua', count: total, tone: 'neutral' as Tone };
  const statuses = Object.keys(WORK_STATUS_LABEL) as WorkStatus[];
  return [
    all,
    ...statuses.map((status) => ({
      status,
      label: WORK_STATUS_LABEL[status],
      count: counts[status],
      tone: WORK_STATUS_TONE[status],
    })),
  ];
}

/** Ringkasan sekaligus saringan: tekan sebuah status untuk hanya melihat driver itu. */
export function DriverStatusSummary({ counts, selected, onSelect }: DriverStatusSummaryProps) {
  return (
    <div role="group" aria-label="Saring status" className="grid grid-cols-3 gap-2 lg:grid-cols-6">
      {tilesOf(counts).map(({ status, label, count, tone }) => (
        <button
          key={status}
          type="button"
          aria-pressed={selected === status}
          onClick={() => onSelect(selected === status ? '' : status)}
          className="flex cursor-pointer flex-col justify-between gap-1 rounded-xl border bg-card p-3 text-left shadow-xs outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:ring-1 aria-pressed:ring-primary"
        >
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span aria-hidden className={cn('size-2 shrink-0 rounded-full', TONE_DOT[tone])} />
            {label}
          </span>
          <span className="text-2xl font-semibold tabular-nums">{count}</span>
        </button>
      ))}
    </div>
  );
}
