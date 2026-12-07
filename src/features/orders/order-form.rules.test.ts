import { toWhatsappDigits } from '@/features/customers/phone';
import { zonedToIso } from './order-form.rules';

describe('zonedToIso', () => {
  // Admin mengetik jam menurut zona aplikasi, apa pun zona komputernya.
  it.each([
    ['Asia/Jakarta', '2026-12-07T07:30:00.000Z'],
    ['Asia/Makassar', '2026-12-07T06:30:00.000Z'],
    ['Asia/Jayapura', '2026-12-07T05:30:00.000Z'],
  ])('14.30 di %s', (timeZone, expected) => {
    expect(zonedToIso('2026-12-07T14:30', timeZone)).toBe(expected);
  });

  it('tetap benar saat tanggal UTC berbeda', () => {
    expect(zonedToIso('2026-12-08T03:00', 'Asia/Jakarta')).toBe('2026-12-07T20:00:00.000Z');
  });
});

describe('toWhatsappDigits', () => {
  it.each(['0812-3456-7890', '+62 812 3456 7890', '812.3456.7890', '62 0812 3456 7890'])(
    '%s dikenali sebagai nomor yang sama',
    (input) => {
      expect(toWhatsappDigits(input)).toBe('6281234567890');
    },
  );
});
