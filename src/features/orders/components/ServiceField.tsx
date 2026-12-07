import { useController, useFormContext } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Select } from '@/components/ui/select';
import { SERVICES } from '@/features/tariff/schemas';
import type { OrderForm } from '../order-form.rules';

/** Layanan MVP (PRD 3.1); makan dan antar sekolah belum bisa dipesan. */
const OPTIONS = (['OJEK', 'ANTAR', 'TITIP'] as const).map((value) => ({
  value,
  label: SERVICES[value],
}));

export function ServiceField() {
  const { control } = useFormContext<OrderForm>();
  const { field } = useController({ control, name: 'service' });

  return (
    <FormField id="order-service" label="Layanan">
      <Select id="order-service" {...field} options={OPTIONS} />
    </FormField>
  );
}
