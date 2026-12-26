import { useEffect } from 'react';
import { useController, useFormContext, useWatch } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { ZoneSelect } from '@/features/master-data/components/ZoneSelect';
import { LandmarkSelect } from '@/features/tariff/components/LandmarkSelect';
import { FREE_POINT, usesFreePoint, type OrderForm } from '../order-form.rules';
import { AddressField } from './AddressField';
import { DistanceAutoFill } from './DistanceAutoFill';
import { TextField } from './TextField';

function PointSelect({ field, label }: { field: 'pickupId' | 'dropId'; label: string }) {
  const { control } = useFormContext<OrderForm>();
  const point = useController({ control, name: field });

  return (
    <FormField id={`order-${field}`} label={label} error={point.fieldState.error?.message}>
      <LandmarkSelect
        id={`order-${field}`}
        {...point.field}
        footer={{ value: FREE_POINT, label: 'Titik bebas' }}
      />
    </FormField>
  );
}

function PickupZone() {
  const { control } = useFormContext<OrderForm>();
  const zone = useController({ control, name: 'pickupZoneId' });

  return (
    <FormField id="order-pickupZoneId" label="Zona jemput" error={zone.fieldState.error?.message}>
      <ZoneSelect id="order-pickupZoneId" emptyLabel="Pilih zona" {...zone.field} />
    </FormField>
  );
}

/** Pin hanya berlaku untuk titik bebas: memilih patokan membuang pin sisi itu (jangan terkirim ke API). */
function useClearPinOnLandmark(side: 'pickup' | 'drop', pointId: string) {
  const { setValue } = useFormContext<OrderForm>();
  useEffect(() => {
    if (pointId === FREE_POINT) return;
    setValue(`${side}Lat`, '');
    setValue(`${side}Lng`, '');
  }, [side, pointId, setValue]);
}

export function RouteFields() {
  const { control } = useFormContext<OrderForm>();
  const [pickupId, dropId] = useWatch({ control, name: ['pickupId', 'dropId'] });
  useClearPinOnLandmark('pickup', pickupId);
  useClearPinOnLandmark('drop', dropId);

  return (
    <>
      <PointSelect field="pickupId" label="Jemput" />
      {pickupId === FREE_POINT && (
        <>
          <AddressField side="pickup" label="Alamat jemput" />
          <PickupZone />
        </>
      )}
      <PointSelect field="dropId" label="Tujuan" />
      {dropId === FREE_POINT && <AddressField side="drop" label="Alamat tujuan" />}
      {usesFreePoint({ pickupId, dropId }) && (
        <>
          <TextField field="kilometres" label="Jarak (km)" inputMode="decimal" />
          <DistanceAutoFill />
        </>
      )}
    </>
  );
}
