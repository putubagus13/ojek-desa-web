import { formatDuration } from '@/lib/format';

/** Sama dengan `MAX_REPORT_DAYS` di backend. */
const MAX_REPORT_DAYS = 93;
const DEFAULT_RANGE_DAYS = 7;
const MS_PER_DAY = 86_400_000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;

export interface Range {
  from: string;
  to: string;
}

const utcMs = (date: string): number => Date.parse(`${date}T00:00:00Z`);

export function lastSevenDays(today: string): Range {
  const from = new Date(utcMs(today) - (DEFAULT_RANGE_DAYS - 1) * MS_PER_DAY);
  return { from: from.toISOString().slice(0, 10), to: today };
}

/** Alasan rentang ditolak, atau `null`. Dicek di sini supaya admin tidak menunggu penolakan server. */
export function rangeProblem({ from, to }: Range): string | null {
  if (!from || !to) return 'Isi kedua tanggal';
  const days = Math.round((utcMs(to) - utcMs(from)) / MS_PER_DAY) + 1;
  if (days < 1) return 'Tanggal awal tidak boleh setelah tanggal akhir';
  return days > MAX_REPORT_DAYS ? `Rentang maksimal ${MAX_REPORT_DAYS} hari` : null;
}

export function formatSeconds(seconds: number | null): string {
  if (seconds === null) return '—';
  const whole = Math.round(seconds);
  if (whole < SECONDS_PER_MINUTE) return `${whole} dtk`;
  if (whole >= SECONDS_PER_HOUR) return formatDuration(Math.floor(whole / SECONDS_PER_MINUTE));
  const rest = whole % SECONDS_PER_MINUTE;
  const minutes = `${Math.floor(whole / SECONDS_PER_MINUTE)} mnt`;
  return rest === 0 ? minutes : `${minutes} ${rest} dtk`;
}

export function formatRating(average: number | null, count: number): string {
  if (average === null) return '—';
  const options = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
  return `${new Intl.NumberFormat('id-ID', options).format(average)} (${count})`;
}
