import { Skeleton } from '@/components/ui/skeleton';
import { useLandmarks, useZones } from '@/features/master-data/hooks';
import type { OrderDetail } from '../api';
import { EditOrderFields } from './EditOrderFields';

interface EditOrderFormProps {
  order: OrderDetail;
  timeZone: string;
  onDone: () => void;
}

/** Dropdown harus sudah berisi sebelum form dipasang, atau pilihan lamanya hilang. */
export function EditOrderForm(props: EditOrderFormProps) {
  const landmarks = useLandmarks();
  const zones = useZones();

  if (!landmarks.data || !zones.data) return <Skeleton className="h-48 w-full" />;
  return <EditOrderFields {...props} />;
}
