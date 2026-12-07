import { Button } from '@/components/ui/button';
import { useSendToDriver } from '../hooks';

const LABEL = { send: 'Kirim ke driver', resend: 'Kirim ulang ke driver' };
/** Dipakai saat mode Manual: pengiriman otomatis menjadi pilihan kedua. */
const ALTERNATIVE_LABEL = { send: 'Kirim otomatis', resend: 'Kirim ulang otomatis' };

interface SendToDriverButtonProps {
  orderId: string;
  action: keyof typeof LABEL;
  alternative: boolean;
}

/** Tanpa dialog konfirmasi: order yang sudah terkirim tetap bisa dibatalkan. */
export function SendToDriverButton({ orderId, action, alternative }: SendToDriverButtonProps) {
  const send = useSendToDriver();
  const label = (alternative ? ALTERNATIVE_LABEL : LABEL)[action];

  return (
    <Button
      size="sm"
      variant={alternative ? 'outline' : 'default'}
      disabled={send.isPending}
      onClick={() => send.mutate(orderId)}
    >
      {send.isPending ? 'Mengirim…' : label}
    </Button>
  );
}
