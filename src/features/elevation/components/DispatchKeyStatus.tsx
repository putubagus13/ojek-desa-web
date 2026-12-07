import { Button } from '@/components/ui/button';
import { useDispatchKeyState } from '@/features/auth/hooks';
import { useNow } from '@/hooks/use-now';
import { CLOCK_TICK_MS } from '@/lib/constants';
import { useElevationStore } from '@/stores/elevation.store';
import { useElevationRemaining } from '../hooks';

const time = (iso: string): string =>
  new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

/** Keadaan kunci: belum ada PIN, terblokir, atau sedang terbuka. */
export function DispatchKeyStatus() {
  const key = useDispatchKeyState();
  const remaining = useElevationRemaining();
  const now = useNow(CLOCK_TICK_MS);
  const lockedUntil = key?.lockedUntil;
  const blocked = lockedUntil && Date.parse(lockedUntil) > now;

  return (
    <div className="flex flex-col gap-2 text-sm empty:hidden">
      {key?.set === false && <p>Anda belum punya PIN. Atur dulu untuk memakai aksi manual.</p>}
      {blocked && (
        <p className="text-destructive">
          Terblokir sampai {time(lockedUntil)} karena terlalu banyak salah PIN.
        </p>
      )}
      {remaining && (
        <div className="flex items-center justify-between gap-2">
          <span>Aksi manual terbuka {remaining} lagi.</span>
          <Button size="sm" variant="outline" onClick={() => useElevationStore.getState().clear()}>
            Kunci lagi
          </Button>
        </div>
      )}
    </div>
  );
}
