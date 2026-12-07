import { FormField } from '@/components/shared/FormField';
import { Select } from '@/components/ui/select';
import { WORK_STATUS_LABEL, type DriverFilter, type Zone } from '../driver.rules';

interface DriverFiltersProps {
  filter: DriverFilter;
  zones: Zone[];
  onChange: (filter: DriverFilter) => void;
}

export function DriverFilters({ filter, zones, onChange }: DriverFiltersProps) {
  return (
    <div className="grid gap-3 sm:w-96 sm:grid-cols-2">
      <FormField id="driver-status" label="Status">
        <Select
          id="driver-status"
          value={filter.status}
          onChange={(event) => onChange({ ...filter, status: event.target.value })}
        >
          <option value="">Semua status</option>
          {Object.entries(WORK_STATUS_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField id="driver-zone" label="Zona">
        <Select
          id="driver-zone"
          value={filter.zoneId}
          onChange={(event) => onChange({ ...filter, zoneId: event.target.value })}
        >
          <option value="">Semua zona</option>
          {zones.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {zone.code} · {zone.name}
            </option>
          ))}
        </Select>
      </FormField>
    </div>
  );
}
