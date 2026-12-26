import { describe, expect, it } from 'vitest';
import { whatsappLink } from './phone';

const SARI = '6281234567890';

const linkOf = (phone: string, text: string): URL => {
  const result = whatsappLink(phone, text);
  if (!result) throw new Error('tautan WhatsApp seharusnya ada');
  return new URL(result);
};

describe('whatsappLink', () => {
  it('mengikat nomor customer dan teks dalam satu tautan', () => {
    expect(whatsappLink(SARI, 'Halo Kak Sari, #027')).toBe(
      'https://wa.me/6281234567890?text=Halo%20Kak%20Sari%2C%20%23027',
    );
  });

  it.each(['081234567890', '+62 812-3456-7890', '6281234567890'])(
    'menormalkan nomor %s ke bentuk 62…',
    (phone) => {
      expect(linkOf(phone, 'Halo').pathname).toBe(`/${SARI}`);
    },
  );

  it('mengembalikan teks apa adanya, termasuk pemisah URL, baris baru, dan emoji', () => {
    const text = `Jemput: Jl. A & B #3?\nTarif: Rp27.500 (50%) +fee 😀 é\n${'x'.repeat(1500)}`;
    expect(linkOf(SARI, text).searchParams.get('text')).toBe(text);
  });

  it.each(['', '12345', '081234', '0215551234'])('tanpa tautan untuk nomor %j', (phone) => {
    expect(whatsappLink(phone, 'Halo')).toBeNull();
  });
});
