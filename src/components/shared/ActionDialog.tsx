import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';

interface ActionDialogProps {
  triggerLabel: string;
  triggerIcon?: ReactNode;
  triggerVariant?: 'default' | 'outline';
  triggerDisabled?: boolean;
  title: string;
  description?: string;
  /** Isi dialog; panggil `close` setelah aksi berhasil. Isinya dibuang saat dialog ditutup. */
  children: (close: () => void) => ReactNode;
}

export function ActionDialog(props: ActionDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant={props.triggerVariant ?? 'default'}
          disabled={props.triggerDisabled}
        >
          {props.triggerIcon}
          {props.triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent title={props.title} description={props.description}>
        {props.children(() => setOpen(false))}
      </DialogContent>
    </Dialog>
  );
}
