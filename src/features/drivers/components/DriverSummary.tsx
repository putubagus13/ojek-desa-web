import { ActionDialog } from '@/components/shared/ActionDialog';
import type { Driver } from '../api';
import { ACCOUNT_STATUS_LABEL, WORK_STATUS_LABEL } from '../driver.rules';
import { useUpdateDriver } from '../hooks';
import { DriverForm } from './DriverForm';

const rows = (driver: Driver): [string, string][] => [
  ['Status akun', ACCOUNT_STATUS_LABEL[driver.accountStatus]],
  ['Status kerja', WORK_STATUS_LABEL[driver.workStatus]],
  ['Nomor WA', driver.phone],
  ['Motor', driver.vehicle],
  ['Plat nomor', driver.plate],
  ['Telegram', driver.linked ? 'Tertaut' : 'Belum tertaut'],
];

export function DriverSummary({ driver, canEdit }: { driver: Driver; canEdit: boolean }) {
  const update = useUpdateDriver();
  const { id, name, phone, vehicle, plate } = driver;

  return (
    <section aria-label="Data driver" className="flex flex-col items-start gap-3">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        {rows(driver).map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {canEdit && (
        <ActionDialog triggerLabel="Ubah data" triggerVariant="outline" title="Ubah data driver">
          {(close) => (
            <DriverForm
              defaultValues={{ name, phone, vehicle, plate }}
              pending={update.isPending}
              onSubmit={(values) => update.mutate({ id, ...values }, { onSuccess: close })}
            />
          )}
        </ActionDialog>
      )}
    </section>
  );
}
