import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { whatsappLink } from '@/features/customers/phone';

/**
 * Membuka chat WhatsApp customer dengan teks terisi. Tanpa nomor yang wajar tidak ada tombol sama
 * sekali, karena tautan tanpa nomor membuka pemilih kontak dan pesan bisa salah chat.
 * `noreferrer` supaya alamat dashboard (memuat id order) tidak ikut terkirim ke WhatsApp.
 */
export function SendWhatsappButton({ phone, text }: { phone: string; text: string }) {
  const href = whatsappLink(phone, text);
  if (!href) return null;

  return (
    <Button asChild size="sm">
      <a href={href} target="_blank" rel="noopener noreferrer">
        <MessageCircle className="size-4" />
        Kirim via WhatsApp
      </a>
    </Button>
  );
}
