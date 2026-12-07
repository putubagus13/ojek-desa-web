import type { PickerProps } from '@/components/ui/picker';
import { Select } from '@/components/ui/select';
import { useZones } from '../hooks';

type ZoneSelectProps = Omit<PickerProps, 'options'> & { emptyLabel: string };

export function ZoneSelect({ emptyLabel, ...props }: ZoneSelectProps) {
  const zones = useZones();
  const options = (zones.data ?? []).map((zone) => ({
    value: zone.id,
    label: `${zone.code} · ${zone.name}`,
  }));

  return <Select {...props} options={[{ value: '', label: emptyLabel }, ...options]} />;
}
