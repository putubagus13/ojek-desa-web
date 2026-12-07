import { useFormContext, useWatch } from 'react-hook-form';
import type { OrderForm } from '../order-form.rules';
import { TextField } from './TextField';

export function DetailFields() {
  const { control } = useFormContext<OrderForm>();
  const service = useWatch({ control, name: 'service' });

  return (
    <>
      {service === 'TITIP' && (
        <TextField field="estPurchase" label="Perkiraan belanja (rupiah)" inputMode="numeric" />
      )}
      <TextField
        field="scheduledAt"
        label="Jadwal jemput (kosongkan bila sekarang)"
        type="datetime-local"
      />
      <TextField field="note" label="Catatan (opsional)" maxLength={500} />
    </>
  );
}
