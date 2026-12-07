import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLogin } from '../hooks';
import { loginSchema, type LoginValues } from '../schemas';

export function LoginForm() {
  const login = useLogin();
  const { register, handleSubmit, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });
  const submit = handleSubmit((values) => login.mutate(values));

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <FormField id="username" label="Username" error={formState.errors.username?.message}>
        <Input id="username" autoComplete="username" autoFocus {...register('username')} />
      </FormField>
      <FormField id="password" label="Password" error={formState.errors.password?.message}>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          {...register('password')}
        />
      </FormField>
      <Button type="submit" disabled={login.isPending}>
        Masuk
      </Button>
    </form>
  );
}
