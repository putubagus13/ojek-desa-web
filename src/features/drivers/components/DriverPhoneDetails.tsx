import { formatDuration } from '@/lib/format';
import type { LiveDriver } from '../api';
import { waitingMinutes, zoneText } from '../driver.rules';

/** Ringkasan di bawah nama; di HP kolom zona, menunggu, dan order disembunyikan. */
export function DriverPhoneDetails({ driver, now }: { driver: LiveDriver; now: number }) {
  const minutes = waitingMinutes(driver, now);

  return (
    <p className="text-xs text-muted-foreground sm:hidden">
      {zoneText(driver)}
      <br />
      {minutes !== null && (
        <>
          Menunggu {formatDuration(minutes)}
          <br />
        </>
      )}
      {driver.todayOrders} order hari ini
    </p>
  );
}
