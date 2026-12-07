import type { UseFormReturn } from 'react-hook-form';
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
    // Kolom mengalir ke bawah: km berurutan dibaca atas ke bawah seperti daftar harga.
    <div className="columns-2 gap-8 sm:columns-3 lg:columns-5">
      {fields.map((field, index) => (
        <div key={field.id} className="mb-1.5 break-inside-avoid">
          <div className="flex items-center gap-2">
            <label htmlFor={`km-${index}`} className="w-12 shrink-0 text-sm text-muted-foreground">
              Km {index + 1}
            </label>
            <Input
              id={`km-${index}`}
              inputMode="numeric"
              className="h-8 min-w-0 text-right tabular-nums"
              {...form.register(`fares.${index}.value`)}
            />
          </div>
          {errors?.[index]?.value && (
            <p className="text-xs text-destructive">{errors[index].value.message}</p>
          )}
        </div>
      ))}
    </div>
  );
}
