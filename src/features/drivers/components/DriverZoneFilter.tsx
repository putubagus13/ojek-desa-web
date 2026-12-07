import { Select } from '@/components/ui/select';
import type { Zone } from '../driver.rules';

interface DriverZoneFilterProps {
  zoneId: string;
  zones: Zone[];
  onChange: (zoneId: string) => void;
}

export function DriverZoneFilter({ zoneId, zones, onChange }: DriverZoneFilterProps) {
  const choices = zones.map((zone) => ({ value: zone.id, label: `${zone.code} · ${zone.name}` }));

  return (
    <Select
      aria-label="Zona"
      value={zoneId}
      onChange={onChange}
      options={[{ value: '', label: 'Semua zona' }, ...choices]}
      className="sm:w-60"
    />
  );
}
