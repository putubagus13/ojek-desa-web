import { useFormContext, useWatch } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { ZoneSelect } from '@/features/master-data/components/ZoneSelect';
import { LandmarkSelect } from '@/features/tariff/components/LandmarkSelect';
import { FREE_POINT, usesFreePoint, type OrderForm } from '../order-form.rules';
import { TextField } from './TextField';

function PointSelect({ field, label }: { field: 'pickupId' | 'dropId'; label: string }) {
  const { register, formState } = useFormContext<OrderForm>();

  return (
    <FormField id={`order-${field}`} label={label} error={formState.errors[field]?.message}>
      <LandmarkSelect id={`order-${field}`} {...register(field)}>
        <option value={FREE_POINT}>Titik bebas</option>
      </LandmarkSelect>
    </FormField>
  );
}

function PickupZone() {
  const { register, formState } = useFormContext<OrderForm>();

  return (
    <FormField
      id="order-pickupZoneId"
      label="Zona jemput"
      error={formState.errors.pickupZoneId?.message}
    >
      <ZoneSelect id="order-pickupZoneId" emptyLabel="Pilih zona" {...register('pickupZoneId')} />
    </FormField>
  );
}

export function RouteFields() {
  const { control } = useFormContext<OrderForm>();
  const [pickupId, dropId] = useWatch({ control, name: ['pickupId', 'dropId'] });

  return (
    <>
      <PointSelect field="pickupId" label="Jemput" />
      {pickupId === FREE_POINT && (
        <>
          <TextField field="pickupText" label="Alamat jemput" maxLength={200} />
          <PickupZone />
        </>
      )}
      <PointSelect field="dropId" label="Tujuan" />
      {dropId === FREE_POINT && (
        <TextField field="dropText" label="Alamat tujuan" maxLength={200} />
      )}
      {usesFreePoint({ pickupId, dropId }) && (
        <TextField field="kilometres" label="Jarak (km)" inputMode="decimal" />
      )}
    </>
  );
}
