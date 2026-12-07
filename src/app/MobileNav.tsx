import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { MainNav } from './MainNav';

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger
        aria-label="Buka menu"
        className="-ml-1 rounded-md p-2 hover:bg-muted lg:hidden"
      >
        <Menu aria-hidden className="size-5" />
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/40" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed top-0 left-0 z-50 flex h-dvh w-64 flex-col gap-4 overflow-y-auto border-r bg-card p-4"
        >
          <div className="flex items-center justify-between">
            <DialogPrimitive.Title className="px-3 font-semibold">Menu</DialogPrimitive.Title>
            <DialogPrimitive.Close aria-label="Tutup" className="rounded-md p-1 hover:bg-muted">
              <X aria-hidden className="size-5" />
            </DialogPrimitive.Close>
          </div>
          <MainNav onNavigate={() => setOpen(false)} />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
