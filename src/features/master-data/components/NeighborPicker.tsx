import type { Zone } from '../api';

interface NeighborPickerProps {
  options: Zone[];
  value: string[];
  onChange: (value: string[]) => void;
}

export function NeighborPicker({ options, value, onChange }: NeighborPickerProps) {
  const toggle = (id: string, checked: boolean) =>
    onChange(checked ? [...value, id] : value.filter((current) => current !== id));

  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-medium">Zona tetangga</legend>
      {options.length === 0 && (
        <p className="text-sm text-muted-foreground">Belum ada zona lain.</p>
      )}
      {options.map((zone) => (
        <label key={zone.id} className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={value.includes(zone.id)}
            onChange={(event) => toggle(zone.id, event.target.checked)}
          />
          {zone.code} · {zone.name}
        </label>
      ))}
    </fieldset>
  );
}
