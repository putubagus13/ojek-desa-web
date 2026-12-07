import { useFormContext, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import type { Customer } from '@/features/customers/api';
import { useCustomerLookup } from '@/features/customers/hooks';
import type { OrderForm } from '../order-form.rules';
import { TextField } from './TextField';

export function CustomerFields() {
  const { control, setValue } = useFormContext<OrderForm>();
  const phone = useWatch({ control, name: 'phone' });
  const { match, suggestions } = useCustomerLookup(phone);
  const choose = (customer: Customer) => {
    setValue('phone', customer.phone, { shouldDirty: true });
    setValue('name', customer.name ?? '', { shouldDirty: true });
  };

  return (
    <>
      <TextField field="phone" label="Nomor WA" inputMode="tel" autoComplete="off" />
      {suggestions.length > 0 && (
        <ul className="flex flex-col items-start gap-1">
          {suggestions.map((customer) => (
            <li key={customer.id}>
              <Button type="button" variant="outline" size="sm" onClick={() => choose(customer)}>
                {customer.name ?? 'Tanpa nama'} · {customer.phone}
              </Button>
            </li>
          ))}
        </ul>
      )}
      {match?.mustPrepay && (
        <p className="text-sm font-medium text-destructive">Customer ini wajib transfer dulu.</p>
      )}
      {match?.note && <p className="text-sm">Catatan customer: {match.note}</p>}
      <TextField field="name" label="Nama customer (opsional)" maxLength={100} autoComplete="off" />
    </>
  );
}
