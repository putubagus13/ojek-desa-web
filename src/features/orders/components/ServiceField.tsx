import { useFormContext } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Select } from '@/components/ui/select';
import { SERVICES } from '@/features/tariff/schemas';
import type { OrderForm } from '../order-form.rules';

/** Layanan MVP (PRD 3.1); makan dan antar sekolah belum bisa dipesan. */
const ORDERABLE = ['OJEK', 'ANTAR', 'TITIP'] as const;

export function ServiceField() {
  const { register } = useFormContext<OrderForm>();

  return (
    <FormField id="order-service" label="Layanan">
      <Select id="order-service" {...register('service')}>
        {ORDERABLE.map((service) => (
          <option key={service} value={service}>
            {SERVICES[service]}
          </option>
        ))}
      </Select>
    </FormField>
  );
}
