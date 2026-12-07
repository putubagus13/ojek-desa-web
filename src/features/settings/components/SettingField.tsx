import type { UseFormRegisterReturn } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { labelOf, TIME_ZONES } from '../labels';
import type { Setting } from '../settings.rules';

interface SettingFieldProps {
  setting: Setting;
  field: UseFormRegisterReturn;
  error?: string;
}

function Control({ setting, field }: Pick<SettingFieldProps, 'setting' | 'field'>) {
  if (setting.key === 'app.timezone') {
    const known = TIME_ZONES.some((zone) => zone.value === setting.value);
    return (
      <Select id={field.name} {...field}>
        {!known && <option value={String(setting.value)}>{String(setting.value)}</option>}
        {TIME_ZONES.map((zone) => (
          <option key={zone.value} value={zone.value}>
            {zone.label}
          </option>
        ))}
      </Select>
    );
  }
  if (setting.group === 'service') return <Input id={field.name} type="time" {...field} />;
  return <Input id={field.name} inputMode="numeric" {...field} />;
}

export function SettingField({ setting, field, error }: SettingFieldProps) {
  const unit = setting.unit ? ` (${setting.unit})` : '';

  return (
    <div className="flex flex-col gap-1">
      <FormField id={field.name} label={`${labelOf(setting.key)}${unit}`} error={error}>
        <Control setting={setting} field={field} />
      </FormField>
      <p className="text-xs text-muted-foreground">{setting.description}</p>
    </div>
  );
}
