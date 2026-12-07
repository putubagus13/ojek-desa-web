import { ActionDialog } from '@/components/shared/ActionDialog';
import { DeleteDialog } from '@/components/shared/DeleteDialog';
import type { Landmark } from '../api';
import { useDeleteLandmark, useUpdateLandmark } from '../hooks';
import { LandmarkForm } from './LandmarkForm';

export function LandmarkActions({ landmark }: { landmark: Landmark }) {
  const update = useUpdateLandmark();
  const remove = useDeleteLandmark();

  return (
    <div className="flex gap-2">
      <ActionDialog triggerLabel="Ubah" triggerVariant="outline" title={`Ubah ${landmark.name}`}>
        {(close) => (
          <LandmarkForm
            landmark={landmark}
            pending={update.isPending}
            onSubmit={({ coordinates, ...values }) =>
              update.mutate({ id: landmark.id, ...values, ...coordinates }, { onSuccess: close })
            }
          />
        )}
      </ActionDialog>
      <DeleteDialog
        title={`Hapus ${landmark.name}?`}
        pending={remove.isPending}
        onConfirm={(close) => remove.mutate(landmark.id, { onSuccess: close })}
      />
    </div>
  );
}
