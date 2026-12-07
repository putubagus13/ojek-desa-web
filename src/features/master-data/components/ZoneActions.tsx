import { ActionDialog } from '@/components/shared/ActionDialog';
import { DeleteDialog } from '@/components/shared/DeleteDialog';
import type { Zone } from '../api';
import { useDeleteZone, useUpdateZone } from '../hooks';
import { ZoneForm } from './ZoneForm';

export function ZoneActions({ zone }: { zone: Zone }) {
  const update = useUpdateZone();
  const remove = useDeleteZone();

  return (
    <div className="flex gap-2">
      <ActionDialog triggerLabel="Ubah" triggerVariant="outline" title={`Ubah zona ${zone.code}`}>
        {(close) => (
          <ZoneForm
            zone={zone}
            pending={update.isPending}
            onSubmit={(values) => update.mutate({ id: zone.id, ...values }, { onSuccess: close })}
          />
        )}
      </ActionDialog>
      <DeleteDialog
        title={`Hapus zona ${zone.code}?`}
        pending={remove.isPending}
        onConfirm={(close) => remove.mutate(zone.id, { onSuccess: close })}
      />
    </div>
  );
}
