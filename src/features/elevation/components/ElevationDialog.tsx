import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { useDispatchKeyState } from '@/features/auth/hooks';
import { useElevatedAction, useElevationRemaining } from '../hooks';
import { elevationSchema, type ElevationValues } from '../schemas';
import { ElevationFields } from './ElevationFields';
import { LockedNotice } from './LockedNotice';

interface ElevationDialogProps {
  submitLabel: string;
  successMessage: string;
  /** `false` selama pilihan khusus aksinya belum dibuat. */
  ready?: boolean;
  run: (reason: string) => Promise<void>;
  onDone: () => void;
  /** Pilihan khusus aksi, di atas alasan dan PIN. */
  children?: ReactNode;
}

/** Isi dialog setiap aksi manual: alasan, dan PIN selama kunci tertutup. */
export function ElevationDialog({ ready = true, ...props }: ElevationDialogProps) {
  const needsPin = useElevationRemaining() === null;
  const noKey = useDispatchKeyState()?.set === false;
  const action = useElevatedAction(props.run, props.successMessage);
  const form = useForm<ElevationValues>({
    resolver: zodResolver(elevationSchema(needsPin)),
    defaultValues: { reason: '', pin: '' },
  });
  const submit = form.handleSubmit(({ reason, pin }) => {
    action.mutate({ reason, pin: needsPin ? pin : null }, { onSuccess: props.onDone });
    // Dikosongkan sekarang, bukan setelah gagal: hasilnya baru tiba sesudah data dimuat ulang, dan
    // saat itu admin bisa sudah mengetik PIN berikutnya.
    form.resetField('pin');
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      {props.children}
      <ElevationFields form={form} needsPin={needsPin} />
      {noKey && (
        <p className="text-sm text-destructive">
          Anda belum punya PIN. Atur PIN lewat tombol Kunci Dispatch di bagian atas.
        </p>
      )}
      <LockedNotice error={action.error} />
      <Button type="submit" disabled={!ready || noKey || action.isPending}>
        {props.submitLabel}
      </Button>
    </form>
  );
}
