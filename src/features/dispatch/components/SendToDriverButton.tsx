import { Button } from '@/components/ui/button';
import { useSendToDriver } from '../hooks';

const LABEL = { send: 'Kirim ke driver', resend: 'Kirim ulang ke driver' };

interface SendToDriverButtonProps {
  orderId: string;
  action: keyof typeof LABEL;
}

/** Tanpa dialog konfirmasi: order yang sudah terkirim tetap bisa dibatalkan. */
export function SendToDriverButton({ orderId, action }: SendToDriverButtonProps) {
  const send = useSendToDriver();

  return (
    <Button size="sm" disabled={send.isPending} onClick={() => send.mutate(orderId)}>
      {send.isPending ? 'Mengirim…' : LABEL[action]}
    </Button>
  );
}
