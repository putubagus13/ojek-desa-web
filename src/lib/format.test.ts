import { formatDateTime, formatDuration } from './format';

describe('formatDateTime', () => {
  // 23.30 UTC sudah berganti hari di Indonesia; tanggalnya harus ikut zona waktu desa.
  const instant = '2026-12-07T23:30:00.000Z';

  it.each([
    ['Asia/Jakarta', '06.30'],
    ['Asia/Makassar', '07.30'],
  ])('menampilkan waktu menurut %s', (timeZone, clock) => {
    const text = formatDateTime(instant, timeZone);

    expect(text).toContain('8 Des 2026');
    expect(text).toContain(clock);
  });
});

describe('formatDuration', () => {
  it.each([
    [0, '0 mnt'],
    [45, '45 mnt'],
    [60, '1 j'],
    [125, '2 j 5 mnt'],
  ])('%i menit → %s', (minutes, expected) => {
    expect(formatDuration(minutes)).toBe(expected);
  });
});
