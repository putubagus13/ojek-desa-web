import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { PinInput } from '@/features/elevation/components/PinInput';
import { useResetDispatchKey } from '../hooks';
import { resetPinSchema, type ResetPinValues } from '../schemas';

export function ResetPinForm({ accountId, onDone }: { accountId: string; onDone: () => void }) {
  const reset = useResetDispatchKey();
  const { register, handleSubmit, formState } = useForm<ResetPinValues>({
    resolver: zodResolver(resetPinSchema),
    defaultValues: { pin: '' },
  });
  const succeed = () => {
    toast.success('PIN diganti');
    onDone();
  };
  const submit = handleSubmit(({ pin }) =>
    reset.mutate({ id: accountId, pin }, { onSuccess: succeed }),
  );

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <FormField id="reset-pin" label="PIN baru" error={formState.errors.pin?.message}>
        <PinInput id="reset-pin" {...register('pin')} />
      </FormField>
      <Button type="submit" disabled={reset.isPending}>
        Simpan PIN
      </Button>
    </form>
  );
}
