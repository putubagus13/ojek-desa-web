import { TONE_BADGE } from '@/components/shared/tones';
import type { Order } from '@/features/orders/api';
import { useNow } from '@/hooks/use-now';
import { COUNTDOWN_TICK_MS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { remainingTime } from '../dispatch.rules';

function countdownText(closesAt: string, now: number): string {
  const remaining = remainingTime(closesAt, now);
  return remaining ? `Sisa ${remaining}` : 'Memilih driver…';
}

/** Ronde dispatch yang sedang terbuka (FR-RT-01). */
export function RoundProgress({ round }: { round: NonNullable<Order['round']> }) {
  const now = useNow(COUNTDOWN_TICK_MS);

  return (
    <p
      role="timer"
      aria-label="Jendela minat"
      className={cn('flex flex-wrap gap-x-3 rounded-md px-2 py-1 text-xs', TONE_BADGE.info)}
    >
      {round.closesAt && (
        <span className="font-semibold tabular-nums">{countdownText(round.closesAt, now)}</span>
      )}
      <span>{round.interestCount} peminat</span>
      {round.attempt > 1 && <span>Ronde ulang</span>}
    </p>
  );
}
