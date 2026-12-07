import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { QuoteBody } from '../api';
import { useQuote } from '../hooks';
import { quoteSchema, type QuoteInput } from '../schemas';
import { QuoteFields } from './QuoteFields';
import { QuoteResult } from './QuoteResult';

const EMPTY: QuoteInput = {
  service: 'OJEK',
  pickupLandmarkId: '',
  dropLandmarkId: '',
  kilometres: '',
};

export function QuoteSimulator() {
  const quote = useQuote();
  const { register, control, handleSubmit, formState } = useForm<QuoteInput, unknown, QuoteBody>({
    resolver: zodResolver(quoteSchema),
    defaultValues: EMPTY,
  });
  const submit = handleSubmit((body) => quote.mutate(body));

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">Memakai pengaturan yang sudah disimpan.</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <QuoteFields control={control} />
        <FormField
          id="kilometres"
          label="Atau jarak manual (km)"
          error={formState.errors.kilometres?.message}
        >
          <Input id="kilometres" inputMode="decimal" {...register('kilometres')} />
        </FormField>
      </div>
      <Button type="submit" size="sm" className="self-start" disabled={quote.isPending}>
        Hitung
      </Button>
      {quote.data && <QuoteResult quote={quote.data} />}
    </form>
  );
}
