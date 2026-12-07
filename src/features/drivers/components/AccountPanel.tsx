import { useTimeZone } from '@/features/settings/hooks';
import { formatDateTime } from '@/lib/format';
import type { Driver } from '../api';
import { AccountActions } from './AccountActions';

export function AccountPanel({ driver }: { driver: Driver }) {
  const timeZone = useTimeZone();
  // Server menolak melepas atau menangguhkan driver yang sedang mengantar (`DRIVER_BUSY`).
  const busy = driver.workStatus === 'BUSY';
  const { activationExpiresAt } = driver;

  return (
    <section aria-label="Akun driver" className="flex flex-col items-start gap-2">
      <h2 className="font-semibold">Akun driver</h2>
      {activationExpiresAt && timeZone.data && (
        <p className="text-sm">
          Ada link aktivasi yang berlaku sampai {formatDateTime(activationExpiresAt, timeZone.data)}
        </p>
      )}
      <AccountActions driver={driver} busy={busy} />
      {busy && (
        <p className="text-sm text-muted-foreground">
          Driver sedang mengantar order: link dan penangguhan menunggu order selesai.
        </p>
      )}
    </section>
  );
}
