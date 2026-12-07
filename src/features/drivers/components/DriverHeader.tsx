import type { Driver } from '../api';
import { AccountStatusBadge } from './AccountStatusBadge';
import { DriverPhoto } from './DriverPhoto';
import { PhotoActions } from './PhotoActions';
import { WorkStatusBadge } from './WorkStatusBadge';

export function DriverHeader({ driver, canEdit }: { driver: Driver; canEdit: boolean }) {
  const hasPhoto = driver.photoUrl !== null;

  return (
    <section
      aria-label="Ringkasan driver"
      className="flex flex-wrap items-center gap-5 rounded-xl border bg-card p-5 shadow-xs"
    >
      <DriverPhoto id={driver.id} name={driver.name} hasPhoto={hasPhoto} />
      <div className="flex flex-col items-start gap-3">
        <dl className="grid grid-cols-[auto_auto] items-center justify-start gap-x-4 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Status akun</dt>
          <dd>
            <AccountStatusBadge status={driver.accountStatus} />
          </dd>
          <dt className="text-muted-foreground">Status kerja</dt>
          <dd>
            <WorkStatusBadge status={driver.workStatus} />
          </dd>
        </dl>
        {canEdit && <PhotoActions id={driver.id} hasPhoto={hasPhoto} />}
      </div>
    </section>
  );
}
