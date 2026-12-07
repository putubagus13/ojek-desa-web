import { returnPath } from './schemas';

describe('returnPath', () => {
  it('memakai jalur di dalam aplikasi', () => {
    expect(returnPath({ from: '/shifts' })).toBe('/shifts');
  });

  it.each([
    ['alamat situs lain', { from: 'https://contoh.test' }],
    ['alamat tanpa skema', { from: '//contoh.test' }],
    ['bukan teks', { from: 7 }],
    ['tanpa state', null],
  ])('kembali ke beranda untuk %s', (_label, state) => {
    expect(returnPath(state)).toBe('/');
  });
});
