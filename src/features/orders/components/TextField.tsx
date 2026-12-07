import type { ComponentProps } from 'react';
import { useFormContext } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Input } from '@/components/ui/input';
import type { OrderForm } from '../order-form.rules';

type TextFieldProps = ComponentProps<'input'> & { field: keyof OrderForm; label: string };

/** Satu isian teks form order beserta pesan salahnya. */
export function TextField({ field, label, ...props }: TextFieldProps) {
  const { register, formState } = useFormContext<OrderForm>();
  const id = `order-${field}`;

  return (
    <FormField id={id} label={label} error={formState.errors[field]?.message}>
      <Input id={id} {...register(field)} {...props} />
    </FormField>
  );
}
