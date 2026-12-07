import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useResetPassword } from '../hooks';
import { resetPasswordSchema, type ResetPasswordValues } from '../schemas';

export function ResetPasswordForm({
  accountId,
  onDone,
}: {
  accountId: string;
  onDone: () => void;
}) {
  const reset = useResetPassword();
  const { register, handleSubmit, formState } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '' },
  });
  const succeed = () => {
    toast.success('Password diganti');
    onDone();
  };
  const submit = handleSubmit((values) =>
    reset.mutate({ id: accountId, ...values }, { onSuccess: succeed }),
  );

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <FormField
        id="newPassword"
        label="Password baru"
        error={formState.errors.newPassword?.message}
      >
        <Input
          id="newPassword"
          type="password"
          autoComplete="new-password"
          {...register('newPassword')}
        />
      </FormField>
      <Button type="submit" disabled={reset.isPending}>
        Simpan
      </Button>
    </form>
  );
}
