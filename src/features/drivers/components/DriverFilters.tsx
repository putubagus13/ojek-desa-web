import { FormField } from '@/components/shared/FormField';
import { Select } from '@/components/ui/select';
import { WORK_STATUS_LABEL, type DriverFilter, type Zone } from '../driver.rules';

interface DriverFiltersProps {
  filter: DriverFilter;
  zones: Zone[];
  onChange: (filter: DriverFilter) => void;
}

const STATUS_OPTIONS = [
  { value: '', label: 'Semua status' },
  ...Object.entries(WORK_STATUS_LABEL).map(([value, label]) => ({ value, label })),
];

export function DriverFilters({ filter, zones, onChange }: DriverFiltersProps) {
  const zoneChoices = zones.map((zone) => ({
    value: zone.id,
    label: `${zone.code} · ${zone.name}`,
  }));

  return (
    <div className="grid gap-3 sm:w-96 sm:grid-cols-2">
      <FormField id="driver-status" label="Status">
        <Select
          id="driver-status"
          value={filter.status}
          onChange={(status) => onChange({ ...filter, status })}
          options={STATUS_OPTIONS}
        />
      </FormField>
      <FormField id="driver-zone" label="Zona">
        <Select
          id="driver-zone"
          value={filter.zoneId}
          onChange={(zoneId) => onChange({ ...filter, zoneId })}
          options={[{ value: '', label: 'Semua zona' }, ...zoneChoices]}
        />
      </FormField>
    </div>
  );
}
