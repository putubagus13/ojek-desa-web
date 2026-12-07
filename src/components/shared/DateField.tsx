import { useId } from 'react';
import { FormField } from '@/components/shared/FormField';
import { Input } from '@/components/ui/input';

interface DateFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function DateField({ label, value, onChange }: DateFieldProps) {
  const id = useId();

  return (
    <FormField id={id} label={label}>
      <Input
        id={id}
        type="date"
        className="w-full bg-card sm:w-44"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </FormField>
  );
}
