import { KeyRound } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { useElevationRemaining } from '../hooks';
import { DispatchKeyForm } from './DispatchKeyForm';
import { DispatchKeyStatus } from './DispatchKeyStatus';

export function DispatchKeyButton() {
  const [open, setOpen] = useState(false);
  const remaining = useElevationRemaining();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant={remaining ? 'outline' : 'ghost'}
          className={remaining ? undefined : 'max-sm:px-1.5'}
        >
          <KeyRound aria-hidden />
          {/* Di HP cukup ikonnya, supaya header tidak bertambah baris. */}
          <span className={remaining ? undefined : 'max-sm:sr-only'}>
            {remaining ? `Kunci terbuka ${remaining}` : 'Kunci Dispatch'}
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent
        title="Kunci Dispatch"
        description="PIN 6 angka, terpisah dari password, untuk membuka aksi manual."
      >
        <DispatchKeyStatus />
        <DispatchKeyForm onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
