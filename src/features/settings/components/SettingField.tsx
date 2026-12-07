import { useController, type Control, type UseFormRegister } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { hintOf, labelOf, TIME_ZONES } from '../labels';
import { fieldName, type Setting } from '../settings.rules';

interface SettingFieldProps {
  setting: Setting;
  register: UseFormRegister<Record<string, string>>;
  control: Control<Record<string, string>, unknown, Record<string, number | string>>;
  error?: string;
}

function TimeZoneSelect({ setting, control }: Pick<SettingFieldProps, 'setting' | 'control'>) {
  const name = fieldName(setting.key);
  const { field } = useController({ control, name });
  const known = TIME_ZONES.some((zone) => zone.value === setting.value);
  const current = { value: String(setting.value), label: String(setting.value) };

  return <Select id={name} {...field} options={known ? TIME_ZONES : [current, ...TIME_ZONES]} />;
}

function SettingControl({ setting, register, control }: Omit<SettingFieldProps, 'error'>) {
  const name = fieldName(setting.key);
  if (setting.key === 'app.timezone') {
    return <TimeZoneSelect setting={setting} control={control} />;
  }
  if (setting.group === 'service') return <Input id={name} type="time" {...register(name)} />;
  return <Input id={name} inputMode="numeric" {...register(name)} />;
}

export function SettingField({ error, ...props }: SettingFieldProps) {
  const { setting } = props;
  const unit = setting.unit ? ` (${setting.unit})` : '';

  return (
    <div className="flex flex-col gap-1">
      <FormField id={fieldName(setting.key)} label={`${labelOf(setting.key)}${unit}`} error={error}>
        <SettingControl {...props} />
      </FormField>
      <p className="text-xs text-muted-foreground">{hintOf(setting.key, setting.description)}</p>
    </div>
  );
}
