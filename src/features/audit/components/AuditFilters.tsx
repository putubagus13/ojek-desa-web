import { DateField } from '@/components/shared/DateField';
import { FormField } from '@/components/shared/FormField';
import { Select } from '@/components/ui/select';
import type { Actor } from '../api';
import { ENTITY_LABEL } from '../audit.labels';
import { isReversed, type AuditFilter } from '../audit.rules';

interface AuditFiltersProps {
  filter: AuditFilter;
  actors: Actor[];
  onChange: (changes: Partial<AuditFilter>) => void;
}

const entityOptions = [
  { value: '', label: 'Semua data' },
  ...Object.entries(ENTITY_LABEL).map(([value, label]) => ({ value, label: label ?? value })),
];

export function AuditFilters({ filter, actors, onChange }: AuditFiltersProps) {
  const actorOptions = [
    { value: '', label: 'Semua akun' },
    ...actors.map((actor) => ({ value: actor.id, label: actor.name })),
  ];

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
        <FormField id="audit-actor" label="Akun">
          <Select
            id="audit-actor"
            className="w-full bg-card sm:w-44"
            options={actorOptions}
            value={filter.userId}
            onChange={(userId) => onChange({ userId })}
          />
        </FormField>
        <FormField id="audit-entity" label="Jenis data">
          <Select
            id="audit-entity"
            className="w-full bg-card sm:w-44"
            options={entityOptions}
            value={filter.entity}
            onChange={(entity) => onChange({ entity })}
          />
        </FormField>
        <DateField label="Dari" value={filter.from} onChange={(from) => onChange({ from })} />
        <DateField label="Sampai" value={filter.to} onChange={(to) => onChange({ to })} />
      </div>
      {isReversed(filter) && (
        <p className="text-sm text-destructive">Tanggal awal tidak boleh setelah tanggal akhir</p>
      )}
    </div>
  );
}
