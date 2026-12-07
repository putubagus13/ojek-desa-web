import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { driverSchema, type DriverValues } from '../schemas';

const FIELDS = [
  { name: 'name', label: 'Nama', inputMode: 'text' },
  { name: 'phone', label: 'Nomor WA', inputMode: 'tel' },
  { name: 'vehicle', label: 'Motor', inputMode: 'text' },
  { name: 'plate', label: 'Plat nomor', inputMode: 'text' },
] as const;

interface DriverFormProps {
  defaultValues: DriverValues;
  pending: boolean;
  onSubmit: (values: DriverValues) => void;
}

export function DriverForm({ defaultValues, pending, onSubmit }: DriverFormProps) {
  const { register, handleSubmit, formState } = useForm<DriverValues>({
    resolver: zodResolver(driverSchema),
    defaultValues,
  });
  const submit = handleSubmit(onSubmit);

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      {FIELDS.map((field) => (
        <FormField
          key={field.name}
          id={`driver-${field.name}`}
          label={field.label}
          error={formState.errors[field.name]?.message}
        >
          <Input
            id={`driver-${field.name}`}
            inputMode={field.inputMode}
            autoComplete="off"
            {...register(field.name)}
          />
        </FormField>
      ))}
      <Button type="submit" disabled={pending}>
        Simpan
      </Button>
    </form>
  );
}
