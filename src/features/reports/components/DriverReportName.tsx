import { Link } from 'react-router';
import type { DriverRow } from '../api';
import { formatSeconds } from '../report.rules';

export function DriverReportName({ driver }: { driver: DriverRow }) {
  return (
    <>
      <Link to={`/drivers/${driver.driverId}`} className="font-medium underline">
        {driver.name}
      </Link>
      <p className="text-xs text-muted-foreground">{driver.plate}</p>
      {/* Di HP dua kolom disembunyikan; isinya pindah ke sini. */}
      <p className="text-xs text-muted-foreground sm:hidden">
        Batal {driver.cancelledByDriver}
        <br />
        Respons {formatSeconds(driver.avgResponseSec)}
      </p>
    </>
  );
}
