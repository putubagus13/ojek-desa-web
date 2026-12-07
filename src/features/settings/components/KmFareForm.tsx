import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useSaveSettings } from '../hooks';
import { wholeNumber } from '../settings.rules';
import { KmFareActions } from './KmFareActions';
import { KmFareRows } from './KmFareRows';
import { SettingsProblems } from './SettingsProblems';

const schema = z.object({ fares: z.array(z.object({ value: wholeNumber })) });

type Input = z.input<typeof schema>;

export function KmFareForm({ fares }: { fares: number[] }) {
  const save = useSaveSettings();
  const form = useForm<Input, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    values: { fares: fares.map((fare) => ({ value: String(fare) })) },
  });
  const rows = useFieldArray({ control: form.control, name: 'fares' });
  const submit = form.handleSubmit((data) =>
    save.mutate({ values: { 'tariff.kmFares': data.fares.map((row) => row.value) } }),
  );
  // Km baru diawali harga km sebelumnya: tarif tidak boleh turun.
  const addKm = () =>
    rows.append({ value: form.getValues(`fares.${rows.fields.length - 1}.value`) });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-3">
      <KmFareRows fields={rows.fields} form={form} />
      <KmFareActions
        count={rows.fields.length}
        disabled={!form.formState.isDirty || save.isPending}
        onAdd={addKm}
        onRemove={() => rows.remove(rows.fields.length - 1)}
      />
      <SettingsProblems error={save.error} />
    </form>
  );
}
