import { useOrderMessages } from '../hooks';
import { CopyMessageButton } from '@/components/shared/CopyMessageButton';
import { SendWhatsappButton } from '@/components/shared/SendWhatsappButton';

interface OrderMessagesProps {
  orderId: string;
  /** Nomor customer order ini; teks hanya boleh dikirim ke nomor ini. */
  customerPhone: string;
}

export function OrderMessages({ orderId, customerPhone }: OrderMessagesProps) {
  const messages = useOrderMessages(orderId);

  return (
    <section aria-label="Teks siap salin" className="flex flex-col gap-3 empty:hidden">
      {messages.data?.map((message) => (
        <div key={message.type} className="flex flex-col items-start gap-2 rounded-md border p-3">
          <h3 className="text-sm font-semibold">{message.title}</h3>
          <p className="text-sm break-words whitespace-pre-line">{message.text}</p>
          <div className="flex flex-wrap gap-2">
            <SendWhatsappButton phone={customerPhone} text={message.text} />
            <CopyMessageButton text={message.text} />
          </div>
        </div>
      ))}
    </section>
  );
}
