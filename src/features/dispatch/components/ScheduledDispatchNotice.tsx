import type { Order } from '@/features/orders/api';
import { useScheduledLeadMin } from '@/features/settings/hooks';
import { useNow } from '@/hooks/use-now';
import { CLOCK_TICK_MS } from '@/lib/constants';
import { noticeText, scheduledNotice } from '../dispatch.rules';

interface ScheduledDispatchNoticeProps {
  order: Pick<Order, 'status' | 'locked' | 'scheduledAt'>;
  timeZone: string;
}

export function ScheduledDispatchNotice({ order, timeZone }: ScheduledDispatchNoticeProps) {
  const lead = useScheduledLeadMin();
  const now = useNow(CLOCK_TICK_MS);
  if (lead.data == null) return null;

  const notice = scheduledNotice(order, lead.data, now);
  if (!notice) return null;
  return (
    <p className="text-sm text-muted-foreground">{noticeText(notice, timeZone, new Date(now))}</p>
  );
}
