import type { UseFormRegister } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Select } from '@/components/ui/select';
import { SERVICES, type QuoteInput } from '../schemas';
import { LandmarkSelect } from './LandmarkSelect';

export function QuoteFields({ register }: { register: UseFormRegister<QuoteInput> }) {
  return (
    <>
      <FormField id="service" label="Layanan">
        <Select id="service" {...register('service')}>
          {Object.entries(SERVICES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField id="pickup" label="Jemput">
        <LandmarkSelect id="pickup" {...register('pickupLandmarkId')} />
      </FormField>
      <FormField id="drop" label="Tujuan">
        <LandmarkSelect id="drop" {...register('dropLandmarkId')} />
      </FormField>
    </>
  );
}
