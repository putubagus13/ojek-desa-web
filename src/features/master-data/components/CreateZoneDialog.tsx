import { ActionDialog } from '@/components/shared/ActionDialog';
import { useCreateZone } from '../hooks';
import { ZoneForm } from './ZoneForm';

export function CreateZoneDialog() {
  const create = useCreateZone();

  return (
    <ActionDialog triggerLabel="Tambah zona" title="Tambah zona">
      {(close) => (
        <ZoneForm
          pending={create.isPending}
          onSubmit={(values) => create.mutate(values, { onSuccess: close })}
        />
      )}
    </ActionDialog>
  );
}
