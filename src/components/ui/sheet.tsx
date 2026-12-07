import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';

interface SheetProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Panel samping di atas halaman; di HP memenuhi layar. */
export function Sheet({ title, onClose, children }: SheetProps) {
  return (
    <DialogPrimitive.Root open onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          // Klik di luar tidak menutup: isian order yang setengah jadi jangan hilang.
          onInteractOutside={(event) => event.preventDefault()}
          className="fixed top-0 right-0 z-50 flex h-dvh w-[min(32rem,100vw)] flex-col gap-4 overflow-y-auto border-l bg-card p-5 shadow-lg"
        >
          <div className="flex items-center justify-between gap-3">
            <DialogPrimitive.Title className="text-lg font-semibold">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close aria-label="Tutup" className="rounded-md p-1 hover:bg-muted">
              <X className="size-5" />
            </DialogPrimitive.Close>
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
