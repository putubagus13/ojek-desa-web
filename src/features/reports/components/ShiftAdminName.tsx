import { formatShortTime } from '@/lib/format';
import type { ShiftRow } from '../api';
import { formatSeconds } from '../report.rules';

/** Admin dan jam shift; di HP kolom konfirmasi disembunyikan dan dirangkum di sini. */
export function ShiftAdminName({ shift, timeZone }: { shift: ShiftRow; timeZone: string }) {
  const end = shift.endedAt ? formatShortTime(shift.endedAt, timeZone) : 'berjalan';

  return (
    <>
      <p className="font-medium">{shift.user.name}</p>
      <p className="text-xs text-muted-foreground">
        {formatShortTime(shift.startedAt, timeZone)} – {end}
      </p>
      <p className="text-xs text-muted-foreground sm:hidden">
        Dikonfirmasi {shift.confirmedOrders} · rata-rata {formatSeconds(shift.avgConfirmSec)}
      </p>
    </>
  );
}
