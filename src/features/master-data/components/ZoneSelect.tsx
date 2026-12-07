import type { ComponentProps } from 'react';
import { Select } from '@/components/ui/select';
import { useZones } from '../hooks';

type ZoneSelectProps = ComponentProps<'select'> & { emptyLabel: string };

/** Pilihan zona. Pemakai memastikan zona sudah dimuat agar nilai awal tidak hilang. */
export function ZoneSelect({ emptyLabel, ...props }: ZoneSelectProps) {
  const zones = useZones();

  return (
    <Select {...props}>
      <option value="">{emptyLabel}</option>
      {zones.data?.map((zone) => (
        <option key={zone.id} value={zone.id}>
          {zone.code} · {zone.name}
        </option>
      ))}
    </Select>
  );
}
