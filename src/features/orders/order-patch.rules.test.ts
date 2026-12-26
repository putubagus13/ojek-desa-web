import { order } from '@/test/orders';
import { formFromOrder, toOrderPatch } from './order-patch.rules';

const JAKARTA = 'Asia/Jakarta';
const stored = {
  ...order({ scheduledAt: '2026-12-09T07:30:00.000Z', note: 'Dekat warung' }),
};
const initial = formFromOrder(stored, JAKARTA);

describe('formFromOrder', () => {
  it('mengisi form dari order, jadwal menurut zona aplikasi', () => {
    expect(initial).toMatchObject({
      pickupId: 'l-pasar',
      dropId: 'l-sd',
      scheduledAt: '2026-12-09T14:30',
      note: 'Dekat warung',
      kilometres: '',
    });
  });

  it('titik bebas membawa alamat dan jaraknya', () => {
    const free = order({
      pickup: { landmarkId: null, text: 'Rumah Pak RT', zoneId: 'z-a', lat: null, lng: null },
      distanceMeters: 3500,
    });

    expect(formFromOrder(free, JAKARTA)).toMatchObject({
      pickupId: 'free',
      pickupText: 'Rumah Pak RT',
      pickupZoneId: 'z-a',
      kilometres: '3,5',
    });
  });
});

describe('formFromOrder: pin peta', () => {
  it('koordinat menjadi string, null menjadi kosong', () => {
    const pinned = order({
      pickup: {
        landmarkId: null,
        text: 'Depan rumah',
        zoneId: 'z-a',
        lat: -5.230958,
        lng: 105.820786,
      },
      drop: { landmarkId: 'l-sd', text: 'SD Negeri', lat: null, lng: null },
      distanceMeters: 4200,
    });

    expect(formFromOrder(pinned, JAKARTA)).toMatchObject({
      pickupLat: '-5.230958',
      pickupLng: '105.820786',
      dropLat: '',
      dropLng: '',
    });
  });
});

describe('toOrderPatch', () => {
  const patch = (changes: Partial<typeof initial>, from = initial) =>
    toOrderPatch(from, { ...from, ...changes }, JAKARTA);

  it('tidak mengirim apa pun bila tidak ada yang berubah', () => {
    expect(patch({})).toEqual({});
  });

  it('hanya mengirim yang berubah; yang dikosongkan menjadi null', () => {
    expect(patch({ note: 'Pagar hijau' })).toEqual({ note: 'Pagar hijau' });
    expect(patch({ note: '', scheduledAt: '' })).toEqual({ note: null, scheduledAt: null });
  });

  it('mengubah tujuan mengirim jemput dan tujuan bersamaan', () => {
    expect(patch({ dropId: 'l-balai' })).toEqual({
      pickup: { landmarkId: 'l-pasar' },
      drop: { landmarkId: 'l-balai' },
    });
  });

  it('titik bebas selalu menyertakan jarak', () => {
    expect(patch({ dropId: 'free', dropText: 'Kebun', kilometres: '4' })).toEqual({
      pickup: { landmarkId: 'l-pasar' },
      drop: { text: 'Kebun' },
      distanceMeters: 4000,
    });
  });

  it('perkiraan belanja ikut hanya untuk titip', () => {
    const titip = formFromOrder(order({ service: 'TITIP', estPurchase: 50000 }), JAKARTA);

    expect(patch({ estPurchase: '75000' }, titip)).toEqual({ estPurchase: 75000 });
    expect(patch({ estPurchase: '' }, titip)).toEqual({ estPurchase: null });
    // Server menghapus perkiraan belanja sendiri; mengirimnya malah ditolak.
    expect(patch({ service: 'OJEK' }, titip)).toEqual({ service: 'OJEK' });
  });
});

describe('toOrderPatch: pin peta', () => {
  const pinned = formFromOrder(
    order({
      pickup: {
        landmarkId: null,
        text: 'Depan rumah',
        zoneId: 'z-a',
        lat: -5.230958,
        lng: 105.820786,
      },
      drop: { landmarkId: 'l-sd', text: 'SD Negeri', lat: null, lng: null },
      distanceMeters: 4200,
      note: 'Awal',
    }),
    JAKARTA,
  );
  const patch = (changes: Partial<typeof pinned>) =>
    toOrderPatch(pinned, { ...pinned, ...changes }, JAKARTA);

  it('mengubah catatan saja tidak memuat jemput/tujuan (pin di server tetap)', () => {
    expect(patch({ note: 'Lewat gang' })).toEqual({ note: 'Lewat gang' });
  });

  it('mengubah pickupLat saja memuat rute lengkap dengan pin dan jarak', () => {
    expect(patch({ pickupLat: '-5.25', pickupLng: '105.84' })).toEqual({
      pickup: { text: 'Depan rumah', zoneId: 'z-a', lat: -5.25, lng: 105.84 },
      drop: { landmarkId: 'l-sd' },
      distanceMeters: 4200,
    });
  });
});
