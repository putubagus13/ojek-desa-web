import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCorrectDistance } from '../hooks';
import { correctionSchema, type CorrectionInput, type CorrectionValues } from '../schemas';

interface CorrectionFormProps {
  fromId: string;
  toId: string;
  onDone: () => void;
}

export function CorrectionForm({ fromId, toId, onDone }: CorrectionFormProps) {
  const correct = useCorrectDistance();
  const { register, handleSubmit, formState } = useForm<CorrectionInput, unknown, CorrectionValues>(
    {
      resolver: zodResolver(correctionSchema),
      defaultValues: { meters: '', bothDirections: true },
    },
  );
  const submit = handleSubmit((values) =>
    correct.mutate({ fromId, toId, ...values }, { onSuccess: onDone }),
  );

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <FormField id="meters" label="Jarak (km)" error={formState.errors.meters?.message}>
        <Input id="meters" inputMode="decimal" {...register('meters')} />
      </FormField>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register('bothDirections')} />
        Berlaku dua arah
      </label>
      <Button type="submit" disabled={correct.isPending}>
        Simpan
      </Button>
    </form>
  );
}
