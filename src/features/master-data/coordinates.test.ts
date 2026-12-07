import { formatCoordinates, initialView, parseCoordinates } from './coordinates';

describe('parseCoordinates', () => {
  it.each([
    '-8.4095, 115.1889',
    '-8.4095,115.1889',
    '  -8.4095   115.1889 ',
    // Bentuk salinan dari Google Maps kadang memakai kurung.
    '(-8.4095, 115.1889)',
  ])('membaca "%s"', (text) => {
    expect(parseCoordinates(text)).toEqual({ lat: -8.4095, lng: 115.1889 });
  });

  it.each([
    ['kosong', ''],
    ['satu angka', '-8.4095'],
    ['tiga angka', '-8.4, 115.1, 2'],
    ['bukan angka', 'pasar desa'],
    ['urutan terbalik (lintang di luar batas)', '115.1889, -8.4095'],
    ['bujur di luar batas', '-8.4, 190'],
    ['titik nol', '0, 0'],
    ['koma sebagai desimal', '-8,4095, 115,1889'],
  ])('menolak %s', (_label, text) => {
    expect(parseCoordinates(text)).toBeNull();
  });
});

describe('formatCoordinates', () => {
  it('membulatkan ke enam desimal (sekitar 10 cm)', () => {
    expect(formatCoordinates({ lat: -8.40951234567, lng: 115.1889 })).toBe('-8.409512, 115.1889');
  });
});

describe('initialView', () => {
  const pasar = { lat: -8.4, lng: 115.1 };
  const sekolah = { lat: -8.6, lng: 115.3 };

  it('memusatkan pada titik yang sedang dipilih', () => {
    expect(initialView(pasar, [sekolah]).center).toEqual([-8.4, 115.1]);
  });

  it('tanpa pilihan, memusatkan di tengah patokan yang sudah ada', () => {
    const [lat, lng] = initialView(null, [pasar, sekolah]).center;

    expect(lat).toBeCloseTo(-8.5);
    expect(lng).toBeCloseTo(115.2);
  });

  it('tanpa data apa pun, menampilkan seluruh Indonesia', () => {
    expect(initialView(null, []).zoom).toBeLessThanOrEqual(5);
  });
});
