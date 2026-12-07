import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useCancelOrder } from '../hooks';
import { cancelSchema, type CancelValues } from '../schemas';

export function CancelOrderForm({ orderId, onDone }: { orderId: string; onDone: () => void }) {
  const cancel = useCancelOrder();
  const { register, handleSubmit, formState } = useForm<CancelValues>({
    resolver: zodResolver(cancelSchema),
    defaultValues: { reason: '' },
  });
  const submit = handleSubmit(({ reason }) =>
    cancel.mutate({ id: orderId, reason }, { onSuccess: onDone }),
  );

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <FormField id="cancel-reason" label="Alasan" error={formState.errors.reason?.message}>
        <Textarea id="cancel-reason" maxLength={500} {...register('reason')} />
      </FormField>
      <Button type="submit" disabled={cancel.isPending}>
        Ya, batalkan
      </Button>
    </form>
  );
}
