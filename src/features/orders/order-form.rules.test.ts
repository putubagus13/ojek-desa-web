import { toWhatsappDigits } from '@/features/customers/phone';
import { parseKilometres } from '@/features/master-data/distance.rules';
import {
  FREE_POINT,
  autoDistanceBody,
  extractMapUrl,
  metersToKilometres,
  toOrderBody,
  zonedToIso,
  type OrderForm,
} from './order-form.rules';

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

const PIN = { lat: '-5.230958', lng: '105.820786' };
const PIN2 = { lat: '-5.241', lng: '105.83' };
const blank: OrderForm = {
  service: 'OJEK',
  phone: '081234567890',
  name: '',
  pickupId: FREE_POINT,
  pickupText: 'Depan rumah Bu Sari',
  pickupZoneId: 'z-a',
  pickupLat: '',
  pickupLng: '',
  dropId: FREE_POINT,
  dropText: 'Pasar Karang Anyar',
  dropLat: '',
  dropLng: '',
  kilometres: '4,2',
  scheduledAt: '',
  note: '',
  estPurchase: '',
};
const withForm = (changes: Partial<OrderForm>): OrderForm => ({ ...blank, ...changes });

describe('extractMapUrl', () => {
  it('URL polos dikembalikan apa adanya', () => {
    expect(extractMapUrl('https://maps.app.goo.gl/AbC123')).toBe('https://maps.app.goo.gl/AbC123');
  });

  it('link diambil dari pesan WhatsApp yang disalin utuh', () => {
    expect(extractMapUrl('Lokasi saya: https://maps.google.com/?q=-5.1,105.1 makasih')).toBe(
      'https://maps.google.com/?q=-5.1,105.1',
    );
  });

  it('tanda baca penutup tidak ikut', () => {
    expect(extractMapUrl('(https://maps.app.goo.gl/AbC).')).toBe('https://maps.app.goo.gl/AbC');
    expect(extractMapUrl('cek https://maps.app.goo.gl/AbC, ya')).toBe(
      'https://maps.app.goo.gl/AbC',
    );
  });

  it('yang pertama dipakai bila ada beberapa link', () => {
    expect(extractMapUrl('https://goo.gl/a lalu https://goo.gl/b')).toBe('https://goo.gl/a');
  });

  it.each(['tanpa link', '', 'ftp://maps.google.com/x', 'maps.google.com/?q=-5,105'])(
    '%j bukan link → null',
    (text) => {
      expect(extractMapUrl(text)).toBeNull();
    },
  );
});

describe('autoDistanceBody', () => {
  const lat = (p: { lat: string; lng: string }) => ({ lat: Number(p.lat), lng: Number(p.lng) });

  it('dua titik berpin → dua koordinat angka', () => {
    const form = withForm({
      pickupLat: PIN.lat,
      pickupLng: PIN.lng,
      dropLat: PIN2.lat,
      dropLng: PIN2.lng,
    });

    expect(autoDistanceBody(form)).toEqual({ from: lat(PIN), to: lat(PIN2) });
  });

  it('pin dan patokan → ujung patokan memakai landmarkId', () => {
    const form = withForm({ pickupLat: PIN.lat, pickupLng: PIN.lng, dropId: 'l-sd' });

    expect(autoDistanceBody(form)).toEqual({ from: lat(PIN), to: { landmarkId: 'l-sd' } });
  });

  it('patokan dan pin → ujung patokan di `from`', () => {
    const form = withForm({ pickupId: 'l-pasar', dropLat: PIN2.lat, dropLng: PIN2.lng });

    expect(autoDistanceBody(form)).toEqual({ from: { landmarkId: 'l-pasar' }, to: lat(PIN2) });
  });

  it('dua patokan → null (memakai jarak antar patokan)', () => {
    expect(autoDistanceBody(withForm({ pickupId: 'l-pasar', dropId: 'l-sd' }))).toBeNull();
  });

  it('pin dan titik bebas tanpa pin → null', () => {
    expect(autoDistanceBody(withForm({ pickupLat: PIN.lat, pickupLng: PIN.lng }))).toBeNull();
  });

  it('patokan belum dipilih → null', () => {
    const form = withForm({ pickupLat: PIN.lat, pickupLng: PIN.lng, dropId: '' });

    expect(autoDistanceBody(form)).toBeNull();
  });

  it('setengah pasangan atau bukan angka → bukan pin', () => {
    expect(autoDistanceBody(withForm({ pickupLat: PIN.lat, dropId: 'l-sd' }))).toBeNull();
    expect(
      autoDistanceBody(withForm({ pickupLat: 'abc', pickupLng: PIN.lng, dropId: 'l-sd' })),
    ).toBeNull();
  });
});

describe('metersToKilometres', () => {
  it.each([
    [1108, '1,108'],
    [5200, '5,2'],
    [1000, '1'],
  ])('%i m → %s km', (meters, expected) => {
    expect(metersToKilometres(meters)).toBe(expected);
  });

  it('bisa dibaca kembali oleh parseKilometres tanpa kehilangan meter', () => {
    expect(parseKilometres(metersToKilometres(1108))).toBe(1108);
  });
});

describe('toOrderBody: pin peta', () => {
  const body = (changes: Partial<OrderForm>) => toOrderBody(withForm(changes), 'Asia/Jakarta');

  it('titik bebas berpin membawa lat dan lng sebagai angka', () => {
    const result = body({
      pickupLat: PIN.lat,
      pickupLng: PIN.lng,
      dropLat: PIN2.lat,
      dropLng: PIN2.lng,
    });

    expect(result.pickup).toEqual({
      text: 'Depan rumah Bu Sari',
      zoneId: 'z-a',
      lat: -5.230958,
      lng: 105.820786,
    });
    expect(result.drop).toEqual({ text: 'Pasar Karang Anyar', lat: -5.241, lng: 105.83 });
  });

  it('patokan tidak pernah membawa lat/lng, walau sisa pin masih ada di form', () => {
    const result = body({
      pickupId: 'l-pasar',
      pickupLat: PIN.lat,
      pickupLng: PIN.lng,
      dropId: 'l-sd',
    });

    expect(result.pickup).toEqual({ landmarkId: 'l-pasar' });
    expect(result.drop).toEqual({ landmarkId: 'l-sd' });
  });

  it('pin kosong tidak dikirim', () => {
    const result = body({});

    expect(result.pickup).toEqual({ text: 'Depan rumah Bu Sari', zoneId: 'z-a' });
    expect(result.drop).toEqual({ text: 'Pasar Karang Anyar' });
  });
});
