import { useNavigate } from 'react-router';
import { ActionDialog } from '@/components/shared/ActionDialog';
import { useCreateDriver } from '../hooks';
import { DriverForm } from './DriverForm';

const EMPTY = { name: '', phone: '', vehicle: '', plate: '' };

export function AddDriverButton() {
  const create = useCreateDriver();
  const navigate = useNavigate();

  return (
    <ActionDialog triggerLabel="Tambah driver" title="Tambah driver">
      {() => (
        <DriverForm
          defaultValues={EMPTY}
          pending={create.isPending}
          // Langsung ke profil: langkah berikutnya adalah membuat link aktivasi di sana.
          onSubmit={(values) =>
            create.mutate(values, { onSuccess: (driver) => void navigate(`/drivers/${driver.id}`) })
          }
        />
      )}
    </ActionDialog>
  );
}
