const MINUTES_PER_HOUR = 60;

/** Waktu dari API (UTC) ditampilkan menurut pengaturan `app.timezone`, bukan zona perangkat. */
export function formatDateTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone,
  }).format(new Date(iso));
}

/** Jam saja untuk hari ini; dengan tanggal untuk hari lain. */
export function formatShortTime(iso: string, timeZone: string, now = new Date()): string {
  const day = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone });
  const time = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone });
  const date = new Date(iso);
  const sameDay = day.format(date) === day.format(now);
  return sameDay ? time.format(date) : `${day.format(date)} ${time.format(date)}`;
}

/** Jarak disimpan dalam meter; admin berpikir dalam kilometer. */
export function formatDistance(meters: number): string {
  const km = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(meters / 1000);
  return `${km} km`;
}

export function formatRupiah(amount: number): string {
  return `Rp${new Intl.NumberFormat('id-ID').format(amount)}`;
}

export function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR);
  const minutes = totalMinutes % MINUTES_PER_HOUR;
  if (hours === 0) return `${minutes} mnt`;
  return minutes === 0 ? `${hours} j` : `${hours} j ${minutes} mnt`;
}
