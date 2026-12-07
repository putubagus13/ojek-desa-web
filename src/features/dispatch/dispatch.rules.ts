import type { Order } from '@/features/orders/api';
import { formatShortTime } from '@/lib/format';

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60_000;
const SECONDS_PER_MINUTE = 60;

/** Cermin aturan `POST /orders/:id/dispatch` (FR-DSP-03); backend tetap yang memutuskan. */
export function dispatchAction(
  order: Pick<Order, 'status' | 'locked' | 'round'>,
): 'send' | 'resend' | null {
  if (order.locked || order.round) return null;
  if (order.status === 'CONFIRMED') return 'send';
  return order.status === 'WAITING_DRIVER' ? 'resend' : null;
}

/** Sisa jendela minat dalam `m:ss`; `null` bila sudah habis. */
export function remainingTime(closesAt: string, now: number): string | null {
  const seconds = Math.ceil((Date.parse(closesAt) - now) / MS_PER_SECOND);
  if (seconds <= 0) return null;
  const rest = String(seconds % SECONDS_PER_MINUTE).padStart(2, '0');
  return `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${rest}`;
}

export interface ScheduledNotice {
  at: string;
  due: boolean;
  waitingFor: 'confirm' | 'transfer' | null;
}

/** Order terjadwal dikirim backend `dispatch.scheduledLeadMin` menit sebelum jemput (FR-ORD-10). */
export function scheduledNotice(
  order: Pick<Order, 'status' | 'locked' | 'scheduledAt'>,
  leadMinutes: number,
  now: number,
): ScheduledNotice | null {
  const notSentYet = order.status === 'NEW' || order.status === 'CONFIRMED';
  if (!order.scheduledAt || !notSentYet) return null;

  const sendAt = Date.parse(order.scheduledAt) - leadMinutes * MS_PER_MINUTE;
  const unconfirmed = order.status === 'NEW' ? 'confirm' : null;
  return {
    at: new Date(sendAt).toISOString(),
    due: sendAt <= now,
    waitingFor: order.locked ? 'transfer' : unconfirmed,
  };
}

const CONDITION = { confirm: 'order dikonfirmasi', transfer: 'transfer diterima' };

export function noticeText(notice: ScheduledNotice, timeZone: string, now: Date): string {
  const lead = 'Akan dikirim otomatis ke driver';
  const condition = notice.waitingFor && CONDITION[notice.waitingFor];
  if (notice.due)
    return condition ? `${lead} segera setelah ${condition}.` : `${lead} sebentar lagi.`;

  // "13.00" menjadi "pukul 13.00"; "5 Jan 13.00" menjadi "5 Jan pukul 13.00".
  const time = formatShortTime(notice.at, timeZone, now).replace(/\S+$/, 'pukul $&');
  return condition ? `${lead} ${time}, setelah ${condition}.` : `${lead} ${time}.`;
}
