import { zodResolver } from '@hookform/resolvers/zod';
import { useController, useForm } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Zone } from '../api';
import { useZones } from '../hooks';
import { zoneSchema, type ZoneValues } from '../schemas';
import { NeighborPicker } from './NeighborPicker';

interface ZoneFormProps {
  /** Kosong berarti membuat zona baru. */
  zone?: Zone;
  pending: boolean;
  onSubmit: (values: ZoneValues) => void;
}

export function ZoneForm({ zone, pending, onSubmit }: ZoneFormProps) {
  const zones = useZones();
  const { register, handleSubmit, control, formState } = useForm<ZoneValues>({
    resolver: zodResolver(zoneSchema),
    defaultValues: {
      code: zone?.code ?? '',
      name: zone?.name ?? '',
      neighborIds: zone?.neighborIds ?? [],
    },
  });
  const neighbors = useController({ control, name: 'neighborIds' });
  const submit = handleSubmit(onSubmit);
  const others = (zones.data ?? []).filter((other) => other.id !== zone?.id);

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <FormField id="code" label="Kode" error={formState.errors.code?.message}>
        <Input id="code" {...register('code')} />
      </FormField>
      <FormField id="name" label="Nama" error={formState.errors.name?.message}>
        <Input id="name" {...register('name')} />
      </FormField>
      <NeighborPicker
        options={others}
        value={neighbors.field.value}
        onChange={neighbors.field.onChange}
      />
      <Button type="submit" disabled={pending}>
        Simpan
      </Button>
    </form>
  );
}
