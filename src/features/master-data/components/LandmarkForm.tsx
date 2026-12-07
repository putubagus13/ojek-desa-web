import { zodResolver } from '@hookform/resolvers/zod';
import { useController, useForm, useWatch } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Landmark } from '../api';
import { formatCoordinates, parseCoordinates } from '../coordinates';
import { useLandmarks } from '../hooks';
import { landmarkSchema, type LandmarkInput, type LandmarkValues } from '../schemas';
import { LocationMap } from './LocationMap';
import { ZoneSelect } from './ZoneSelect';

interface LandmarkFormProps {
  /** Kosong berarti membuat patokan baru. */
  landmark?: Landmark;
  pending: boolean;
  onSubmit: (values: LandmarkValues) => void;
}

function defaultsOf(landmark?: Landmark): LandmarkInput {
  if (!landmark) return { name: '', zoneId: '', coordinates: '' };
  const { name, zoneId } = landmark;
  return { name, zoneId, coordinates: formatCoordinates(landmark) };
}

export function LandmarkForm({ landmark, pending, onSubmit }: LandmarkFormProps) {
  const landmarks = useLandmarks();
  const { register, handleSubmit, control, setValue, formState } = useForm<
    LandmarkInput,
    unknown,
    LandmarkValues
  >({ resolver: zodResolver(landmarkSchema), defaultValues: defaultsOf(landmark) });
  const text = useWatch({ control, name: 'coordinates' });
  const zone = useController({ control, name: 'zoneId' }).field;
  const submit = handleSubmit(onSubmit);
  const { errors, isSubmitted } = formState;

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <FormField id="name" label="Nama" error={errors.name?.message}>
        <Input id="name" {...register('name')} />
      </FormField>
      <FormField id="zoneId" label="Zona" error={errors.zoneId?.message}>
        <ZoneSelect id="zoneId" emptyLabel="Pilih zona" {...zone} />
      </FormField>
      <FormField
        id="coordinates"
        label="Koordinat (lintang, bujur)"
        error={errors.coordinates?.message}
      >
        <Input id="coordinates" placeholder="-8.4095, 115.1889" {...register('coordinates')} />
      </FormField>
      <LocationMap
        selected={parseCoordinates(text)}
        others={landmarks.data ?? []}
        onPick={(point) =>
          setValue('coordinates', formatCoordinates(point), { shouldValidate: isSubmitted })
        }
      />
      <Button type="submit" disabled={pending}>
        Simpan
      </Button>
    </form>
  );
}
