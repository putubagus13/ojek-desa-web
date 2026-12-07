import { useNow } from '@/hooks/use-now';
import { CLOCK_TICK_MS } from '@/lib/constants';
import { formatDuration } from '@/lib/format';
import { minutesSince } from '../order.rules';

/** Lama order di status sekarang; merah bila server menandainya bermasalah. */
export function StatusTimer({ since, late }: { since: string; late: boolean }) {
  const now = useNow(CLOCK_TICK_MS);

  return (
    <span
      title="Lama di status ini"
      className={late ? 'font-semibold text-destructive' : 'text-muted-foreground'}
    >
      {formatDuration(minutesSince(since, now))}
    </span>
  );
}
