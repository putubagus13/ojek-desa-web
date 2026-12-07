import { zodResolver } from '@hookform/resolvers/zod';
import { useController, useForm } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCreateAccount } from '../hooks';
import { createAccountSchema, type CreateAccountValues } from '../schemas';
import { RoleFields } from './RoleFields';

const EMPTY: CreateAccountValues = {
  username: '',
  name: '',
  role: 'ADMIN',
  password: '',
  canManualDispatch: false,
};

export function CreateAccountForm({ onDone }: { onDone: () => void }) {
  const create = useCreateAccount();
  const { register, handleSubmit, control, formState } = useForm<CreateAccountValues>({
    resolver: zodResolver(createAccountSchema),
    defaultValues: EMPTY,
  });
  const role = useController({ control, name: 'role' }).field;
  const submit = handleSubmit((values) => create.mutate(values, { onSuccess: onDone }));
  const { errors } = formState;

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <FormField id="username" label="Username" error={errors.username?.message}>
        <Input id="username" autoComplete="off" {...register('username')} />
      </FormField>
      <FormField id="name" label="Nama" error={errors.name?.message}>
        <Input id="name" {...register('name')} />
      </FormField>
      <FormField id="password" label="Password awal" error={errors.password?.message}>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          {...register('password')}
        />
      </FormField>
      <RoleFields
        roleField={role}
        dispatchField={register('canManualDispatch')}
        showDispatch={role.value === 'ADMIN'}
      />
      <Button type="submit" disabled={create.isPending}>
        Simpan
      </Button>
    </form>
  );
}
