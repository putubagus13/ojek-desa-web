import { zodResolver } from '@hookform/resolvers/zod';
import { useController, useForm } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Account } from '../api';
import { useUpdateAccount } from '../hooks';
import { editAccountSchema, type EditAccountValues } from '../schemas';
import { RoleFields } from './RoleFields';

export function EditAccountForm({ account, onDone }: { account: Account; onDone: () => void }) {
  const update = useUpdateAccount();
  const isOwner = account.role === 'OWNER';
  const { register, handleSubmit, control, formState } = useForm<EditAccountValues>({
    resolver: zodResolver(editAccountSchema),
    defaultValues: {
      name: account.name,
      role: account.role === 'COORDINATOR' ? 'COORDINATOR' : 'ADMIN',
      canManualDispatch: account.canManualDispatch,
    },
  });
  const role = useController({ control, name: 'role' }).field;
  const submit = handleSubmit((values) => {
    // Akun OWNER hanya boleh diubah namanya; field lain ditolak backend.
    const patch = isOwner ? { name: values.name } : values;
    update.mutate({ id: account.id, ...patch }, { onSuccess: onDone });
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <FormField id="name" label="Nama" error={formState.errors.name?.message}>
        <Input id="name" {...register('name')} />
      </FormField>
      {!isOwner && (
        <RoleFields
          roleField={role}
          dispatchField={register('canManualDispatch')}
          showDispatch={role.value === 'ADMIN'}
        />
      )}
      <Button type="submit" disabled={update.isPending}>
        Simpan
      </Button>
    </form>
  );
}
