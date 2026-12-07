import { useController, type Control } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Select } from '@/components/ui/select';
import type { QuoteBody } from '../api';
import { SERVICES, type QuoteInput } from '../schemas';
import { LandmarkSelect } from './LandmarkSelect';

const SERVICE_OPTIONS = Object.entries(SERVICES).map(([value, label]) => ({ value, label }));

export function QuoteFields({ control }: { control: Control<QuoteInput, unknown, QuoteBody> }) {
  const service = useController({ control, name: 'service' }).field;
  const pickup = useController({ control, name: 'pickupLandmarkId' }).field;
  const drop = useController({ control, name: 'dropLandmarkId' }).field;

  return (
    <>
      <FormField id="service" label="Layanan">
        <Select id="service" {...service} options={SERVICE_OPTIONS} />
      </FormField>
      <FormField id="pickup" label="Jemput">
        <LandmarkSelect id="pickup" {...pickup} />
      </FormField>
      <FormField id="drop" label="Tujuan">
        <LandmarkSelect id="drop" {...drop} />
      </FormField>
    </>
  );
}
