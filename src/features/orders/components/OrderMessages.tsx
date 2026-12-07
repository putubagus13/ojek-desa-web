import { useOrderMessages } from '../hooks';
import { CopyMessageButton } from '@/components/shared/CopyMessageButton';

export function OrderMessages({ orderId }: { orderId: string }) {
  const messages = useOrderMessages(orderId);

  return (
    <section aria-label="Teks siap salin" className="flex flex-col gap-3 empty:hidden">
      {messages.data?.map((message) => (
        <div key={message.type} className="flex flex-col items-start gap-2 rounded-md border p-3">
          <h3 className="text-sm font-semibold">{message.title}</h3>
          <p className="text-sm break-words whitespace-pre-line">{message.text}</p>
          <CopyMessageButton text={message.text} />
        </div>
      ))}
    </section>
  );
}
