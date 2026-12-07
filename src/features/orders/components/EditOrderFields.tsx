import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { OrderDetail } from '../api';
import { useUpdateOrder } from '../hooks';
import type { OrderForm } from '../order-form.rules';
import { formFromOrder, toOrderPatch } from '../order-patch.rules';
import { orderFormSchema } from '../schemas';
import { DetailFields } from './DetailFields';
import { LiveQuote } from './LiveQuote';
import { RouteFields } from './RouteFields';
import { ServiceField } from './ServiceField';

interface EditOrderFieldsProps {
  order: OrderDetail;
  timeZone: string;
  onDone: () => void;
}

export function EditOrderFields({ order, timeZone, onDone }: EditOrderFieldsProps) {
  const update = useUpdateOrder();
  // Dibekukan saat dibuka: perubahan dari tempat lain tidak ikut dianggap suntingan admin ini.
  const [initial] = useState(() => formFromOrder(order, timeZone));
  const form = useForm<OrderForm>({
    resolver: zodResolver(orderFormSchema(timeZone), undefined, { raw: true }),
    defaultValues: initial,
  });
  const submit = form.handleSubmit((values) => {
    const patch = toOrderPatch(initial, values, timeZone);
    if (Object.keys(patch).length === 0) return void toast.info('Tidak ada yang berubah');
    update.mutate({ id: order.id, ...patch }, { onSuccess: onDone });
  });

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        {order.status === 'CONFIRMED' && (
          <p className="text-sm">
            Mengubah layanan, rute, atau jadwal membuat order perlu dikonfirmasi ulang.
          </p>
        )}
        <ServiceField />
        <RouteFields />
        <DetailFields />
        <p className="text-xs text-muted-foreground">
          Tarif order hanya dihitung ulang bila layanan atau jarak berubah.
        </p>
        <LiveQuote />
        <Button type="submit" disabled={update.isPending}>
          Simpan perubahan
        </Button>
      </form>
    </FormProvider>
  );
}
