import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useEndShift } from '../hooks';
import { endShiftSchema, type EndShiftValues } from '../schemas';

export function EndShiftForm({ onDone }: { onDone: () => void }) {
  const endShift = useEndShift();
  const { register, handleSubmit, formState } = useForm<EndShiftValues>({
    resolver: zodResolver(endShiftSchema),
    defaultValues: { handoverNote: '' },
  });
  const submit = handleSubmit((values) => endShift.mutate(values, { onSuccess: onDone }));

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <FormField
        id="handoverNote"
        label="Catatan serah terima"
        error={formState.errors.handoverNote?.message}
      >
        <Textarea id="handoverNote" {...register('handoverNote')} />
      </FormField>
      <Button type="submit" disabled={endShift.isPending}>
        Simpan dan akhiri
      </Button>
    </form>
  );
}
