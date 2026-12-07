import { formatRating, formatSeconds, lastSevenDays, rangeProblem } from './report.rules';

describe('rentang laporan (batas sama dengan backend)', () => {
  it('bawaannya tujuh hari sampai hari ini', () => {
    expect(lastSevenDays('2026-12-07')).toEqual({ from: '2026-12-01', to: '2026-12-07' });
    expect(lastSevenDays('2027-01-03')).toEqual({ from: '2026-12-28', to: '2027-01-03' });
  });

  it.each([
    ['2026-12-01', '2026-12-07', null],
    ['2026-12-07', '2026-12-07', null],
    // 93 hari termasuk kedua ujungnya.
    ['2026-09-06', '2026-12-07', null],
    ['2026-09-05', '2026-12-07', 'Rentang maksimal 93 hari'],
    ['2026-12-08', '2026-12-07', 'Tanggal awal tidak boleh setelah tanggal akhir'],
    ['', '2026-12-07', 'Isi kedua tanggal'],
  ])('%s s.d. %s → %s', (from, to, expected) => {
    expect(rangeProblem({ from, to })).toBe(expected);
  });
});

describe('angka laporan', () => {
  it.each([
    [null, '—'],
    [45, '45 dtk'],
    [65, '1 mnt 5 dtk'],
    [120, '2 mnt'],
    [3900, '1 j 5 mnt'],
  ])('%s detik → %s', (seconds, expected) => {
    expect(formatSeconds(seconds)).toBe(expected);
  });

  it('rating ditulis satu desimal beserta jumlah penilaiannya', () => {
    expect(formatRating(4.5, 2)).toBe('4,5 (2)');
    expect(formatRating(5, 1)).toBe('5,0 (1)');
    expect(formatRating(null, 0)).toBe('—');
  });
});
