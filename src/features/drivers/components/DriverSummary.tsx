import { ActionDialog } from '@/components/shared/ActionDialog';
import { SectionCard } from '@/components/shared/SectionCard';
import type { Driver } from '../api';
import { useUpdateDriver } from '../hooks';
import { DriverForm } from './DriverForm';

const rows = (driver: Driver): [string, string][] => [
  ['Nomor WA', driver.phone],
  ['Motor', driver.vehicle],
  ['Plat nomor', driver.plate],
  ['Telegram', driver.linked ? 'Tertaut' : 'Belum tertaut'],
];

function EditDriverButton({ driver }: { driver: Driver }) {
  const update = useUpdateDriver();
  const { id, name, phone, vehicle, plate } = driver;

  return (
    <ActionDialog triggerLabel="Ubah data" triggerVariant="outline" title="Ubah data driver">
      {(close) => (
        <DriverForm
          defaultValues={{ name, phone, vehicle, plate }}
          pending={update.isPending}
          onSubmit={(values) => update.mutate({ id, ...values }, { onSuccess: close })}
        />
      )}
    </ActionDialog>
  );
}

export function DriverSummary({ driver, canEdit }: { driver: Driver; canEdit: boolean }) {
  return (
    <SectionCard title="Data driver" actions={canEdit && <EditDriverButton driver={driver} />}>
      <dl className="divide-y text-sm">
        {rows(driver).map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2 first:pt-0 last:pb-0">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  );
}
