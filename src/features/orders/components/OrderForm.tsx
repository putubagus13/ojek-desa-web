import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import type { CreateOrderBody } from '../api';
import { useCreateOrder } from '../hooks';
import type { OrderForm as Values } from '../order-form.rules';
import { orderFormSchema } from '../schemas';
import { CustomerFields } from './CustomerFields';
import { DetailFields } from './DetailFields';
import { LiveQuote } from './LiveQuote';
import { RouteFields } from './RouteFields';
import { ServiceField } from './ServiceField';

const EMPTY: Values = {
  service: 'OJEK',
  phone: '',
  name: '',
  pickupId: '',
  pickupText: '',
  pickupZoneId: '',
  pickupLat: '',
  pickupLng: '',
  dropId: '',
  dropText: '',
  dropLat: '',
  dropLng: '',
  kilometres: '',
  scheduledAt: '',
  note: '',
  estPurchase: '',
};

interface OrderFormProps {
  timeZone: string;
  onCreated: (id: string) => void;
}

export function OrderForm({ timeZone, onCreated }: OrderFormProps) {
  const create = useCreateOrder();
  const resolver = useMemo(() => zodResolver(orderFormSchema(timeZone)), [timeZone]);
  const form = useForm<Values, unknown, CreateOrderBody>({ resolver, defaultValues: EMPTY });
  const submit = form.handleSubmit((body) =>
    create.mutate(body, { onSuccess: (created) => onCreated(created.id) }),
  );

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        <ServiceField />
        <CustomerFields />
        <RouteFields />
        <DetailFields />
        <LiveQuote />
        <Button type="submit" disabled={create.isPending}>
          Simpan order
        </Button>
      </form>
    </FormProvider>
  );
}
