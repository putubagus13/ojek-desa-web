const MINUTES_PER_HOUR = 60;

/** Waktu dari API (UTC) ditampilkan menurut pengaturan `app.timezone`, bukan zona perangkat. */
export function formatDateTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone,
  }).format(new Date(iso));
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
