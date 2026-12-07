import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSetDispatchKey } from '../hooks';
import { dispatchKeySchema, type DispatchKeyValues } from '../schemas';
import { PinInput } from './PinInput';

export function DispatchKeyForm({ onDone }: { onDone: () => void }) {
  const save = useSetDispatchKey();
  const { register, handleSubmit, formState } = useForm<DispatchKeyValues>({
    resolver: zodResolver(dispatchKeySchema),
    defaultValues: { password: '', newPin: '', confirmPin: '' },
  });
  const succeed = () => {
    toast.success('Kunci Dispatch disimpan');
    onDone();
  };
  const submit = handleSubmit(({ password, newPin }) =>
    save.mutate({ password, newPin }, { onSuccess: succeed }),
  );
  const { errors } = formState;

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <FormField id="key-password" label="Password akun" error={errors.password?.message}>
        <Input
          id="key-password"
          type="password"
          autoComplete="current-password"
          {...register('password')}
        />
      </FormField>
      <FormField id="key-pin" label="PIN baru" error={errors.newPin?.message}>
        <PinInput id="key-pin" {...register('newPin')} />
      </FormField>
      <FormField id="key-confirm" label="Ulangi PIN baru" error={errors.confirmPin?.message}>
        <PinInput id="key-confirm" {...register('confirmPin')} />
      </FormField>
      <Button type="submit" disabled={save.isPending}>
        Simpan PIN
      </Button>
    </form>
  );
}
