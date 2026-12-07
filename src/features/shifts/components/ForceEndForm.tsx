import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useForceEndShift } from '../hooks';
import { forceEndSchema, type ForceEndInput, type ForceEndValues } from '../schemas';

export function ForceEndForm({ shiftId, onDone }: { shiftId: string; onDone: () => void }) {
  const forceEnd = useForceEndShift();
  const { register, handleSubmit, formState } = useForm<ForceEndInput, unknown, ForceEndValues>({
    resolver: zodResolver(forceEndSchema),
    defaultValues: { reason: '', handoverNote: '' },
  });
  const submit = handleSubmit((values) =>
    forceEnd.mutate({ shiftId, ...values }, { onSuccess: onDone }),
  );

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <FormField id="reason" label="Alasan" error={formState.errors.reason?.message}>
        <Input id="reason" {...register('reason')} />
      </FormField>
      <FormField
        id="forceNote"
        label="Catatan serah terima (opsional)"
        error={formState.errors.handoverNote?.message}
      >
        <Textarea id="forceNote" {...register('handoverNote')} />
      </FormField>
      <Button type="submit" disabled={forceEnd.isPending}>
        Tutup shift
      </Button>
    </form>
  );
}
