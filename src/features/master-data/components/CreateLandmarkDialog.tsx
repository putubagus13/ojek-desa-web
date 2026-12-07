import { ActionDialog } from '@/components/shared/ActionDialog';
import { useCreateLandmark } from '../hooks';
import { LandmarkForm } from './LandmarkForm';

export function CreateLandmarkDialog() {
  const create = useCreateLandmark();

  return (
    <ActionDialog triggerLabel="Tambah patokan" title="Tambah patokan">
      {(close) => (
        <LandmarkForm
          pending={create.isPending}
          onSubmit={({ coordinates, ...values }) =>
            create.mutate({ ...values, ...coordinates }, { onSuccess: close })
          }
        />
      )}
    </ActionDialog>
  );
}
