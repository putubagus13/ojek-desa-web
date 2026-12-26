import { useEffect, useRef } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { useRouteDistance } from '@/features/locations/hooks';
import { toApiError } from '@/lib/api/errors';
import { autoDistanceBody, metersToKilometres, type OrderForm } from '../order-form.rules';

/**
 * Mengisi "Jarak (km)" dari rute motor bila titik jemput/tujuan berpin (FR-ORD-11). Km hanya diisi
 * ulang saat titiknya berubah dari yang ada ketika form dibuka: ketikan admin tidak ditimpa, dan
 * membuka form ubah order tidak mengubah jarak tersimpan (jadi mengubah catatan tidak mengirim rute).
 */
export function DistanceAutoFill() {
  const { control, setValue } = useFormContext<OrderForm>();
  const [pickupId, dropId, pickupLat, pickupLng, dropLat, dropLng] = useWatch({
    control,
    name: ['pickupId', 'dropId', 'pickupLat', 'pickupLng', 'dropLat', 'dropLng'],
  });
  const body = autoDistanceBody({ pickupId, dropId, pickupLat, pickupLng, dropLat, dropLng });
  const distance = useRouteDistance(body);
  const key = JSON.stringify(body);
  const openedWith = useRef(key);
  const routeChanged = useRef(false);

  // Urutan efek penting: penanda perubahan harus terpasang sebelum efek pengisi membacanya.
  useEffect(() => {
    if (key !== openedWith.current) routeChanged.current = true;
  }, [key]);

  useEffect(() => {
    if (distance.data === undefined || !routeChanged.current) return;
    setValue('kilometres', metersToKilometres(distance.data), { shouldDirty: true });
  }, [distance.data, setValue]);

  useEffect(() => {
    if (distance.error) toast.error(toApiError(distance.error).message);
  }, [distance.error]);

  if (distance.isFetching) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Menghitung jarak dari peta…
      </p>
    );
  }
  if (distance.data === undefined) return null;
  return (
    <p role="status" className="text-sm text-muted-foreground">
      Jarak dihitung otomatis (motor). Boleh diubah.
    </p>
  );
}
