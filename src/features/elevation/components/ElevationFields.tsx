import type { UseFormReturn } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Textarea } from '@/components/ui/textarea';
import { REASON_MAX, type ElevationValues } from '../schemas';
import { PinInput } from './PinInput';

interface ElevationFieldsProps {
  form: UseFormReturn<ElevationValues>;
  needsPin: boolean;
}

export function ElevationFields({ form, needsPin }: ElevationFieldsProps) {
  const { errors } = form.formState;

  return (
    <>
      <FormField id="elevation-reason" label="Alasan" error={errors.reason?.message}>
        <Textarea id="elevation-reason" maxLength={REASON_MAX} {...form.register('reason')} />
      </FormField>
      {needsPin && (
        <FormField id="elevation-pin" label="PIN Kunci Dispatch" error={errors.pin?.message}>
          <PinInput id="elevation-pin" {...form.register('pin')} />
        </FormField>
      )}
    </>
  );
}
