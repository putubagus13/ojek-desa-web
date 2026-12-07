import { useEffect, useState } from 'react';

/** Waktu sekarang yang diperbarui berkala, supaya lama menunggu di layar ikut berjalan. */
export function useNow(intervalMs: number): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return now;
}
