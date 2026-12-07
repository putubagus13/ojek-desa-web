import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSaveGroup } from '../hooks';
import { fieldName, groupSchema, type Setting } from '../settings.rules';
import { SettingField } from './SettingField';
import { SettingsProblems } from './SettingsProblems';

function valuesOf(settings: Setting[]): Record<string, string> {
  const entries = settings.map((item) => [fieldName(item.key), String(item.value)] as const);
  return { ...Object.fromEntries(entries), reason: '' };
}

export function SettingsGroupForm({ settings }: { settings: Setting[] }) {
  const { saveGroup, isPending, error } = useSaveGroup(settings);
  const { register, handleSubmit, formState } = useForm<
    Record<string, string>,
    unknown,
    Record<string, number | string>
  >({
    resolver: zodResolver(groupSchema(settings)),
    values: valuesOf(settings),
  });
  const { errors, dirtyFields } = formState;
  const changed = settings.some((item) => dirtyFields[fieldName(item.key)]);

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(saveGroup)(event)}
      className="flex flex-col gap-4"
    >
      {settings.map((setting) => (
        <SettingField
          key={setting.key}
          setting={setting}
          field={register(fieldName(setting.key))}
          error={errors[fieldName(setting.key)]?.message}
        />
      ))}
      <FormField
        id={`reason-${settings[0]?.group}`}
        label="Alasan perubahan (opsional)"
        error={errors.reason?.message}
      >
        <Input id={`reason-${settings[0]?.group}`} {...register('reason')} />
      </FormField>
      <SettingsProblems error={error} />
      <Button type="submit" className="self-start" disabled={!changed || isPending}>
        Simpan
      </Button>
    </form>
  );
}
