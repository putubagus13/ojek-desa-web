import { useForm } from 'react-hook-form';
import { FormField } from '@/components/shared/FormField';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import type { Customer } from '../api';
import { useUpdateCustomer } from '../hooks';

interface Values {
  mustPrepay: boolean;
  note: string;
}

/** Tanda wajib transfer dan catatan (FR-CUS-03). Panjang catatan dibatasi di isian. */
export function CustomerForm({ customer }: { customer: Customer }) {
  const update = useUpdateCustomer();
  const { register, handleSubmit, formState } = useForm<Values>({
    values: { mustPrepay: customer.mustPrepay, note: customer.note ?? '' },
  });
  const submit = handleSubmit(({ mustPrepay, note }) =>
    update.mutate({ id: customer.id, mustPrepay, note: note.trim() || null }),
  );

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-3">
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register('mustPrepay')} />
        Wajib transfer dulu
      </label>
      <FormField id="customer-note" label="Catatan customer">
        <Textarea id="customer-note" maxLength={500} {...register('note')} />
      </FormField>
      <Button
        type="submit"
        size="sm"
        variant="outline"
        className="self-start"
        disabled={!formState.isDirty || update.isPending}
      >
        Simpan customer
      </Button>
    </form>
  );
}
