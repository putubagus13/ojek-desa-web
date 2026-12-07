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
        <Button size="sm" variant={remaining ? 'outline' : 'ghost'}>
          <KeyRound aria-hidden />
          {remaining ? `Kunci terbuka ${remaining}` : 'Kunci Dispatch'}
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
