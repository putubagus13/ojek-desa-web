import type { UseFormReturn } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Input } from '@/components/ui/input';

interface FareInput {
  fares: { value: string }[];
}

interface KmFareRowsProps<Output> {
  fields: { id: string }[];
  form: UseFormReturn<FareInput, unknown, Output>;
}

export function KmFareRows<Output>({ fields, form }: KmFareRowsProps<Output>) {
  const errors = form.formState.errors.fares;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
      {fields.map((field, index) => (
        <FormField
          key={field.id}
          id={`km-${index}`}
          label={`Km ${index + 1}`}
          error={errors?.[index]?.value?.message}
        >
          <Input
            id={`km-${index}`}
            inputMode="numeric"
            {...form.register(`fares.${index}.value`)}
          />
        </FormField>
      ))}
    </div>
  );
}
