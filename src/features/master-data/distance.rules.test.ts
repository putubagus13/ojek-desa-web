import { landmark } from '@/test/master-data';
import { buildDistanceRows, parseKilometres } from './distance.rules';

const distance = (fromId: string, toId: string, meters: number, isManual = false) => ({
  fromId,
  toId,
  meters,
  isManual,
  updatedAt: '2026-12-07T01:00:00.000Z',
});

describe('buildDistanceRows', () => {
  const pasar = landmark({});
  const sekolah = landmark({ id: 'l-sd', name: 'SD Negeri' });
  const balai = landmark({ id: 'l-balai', name: 'Balai' });

  it('memasangkan arah pergi dan pulang, tanpa patokan asal', () => {
    const rows = buildDistanceRows(
      'l-pasar',
      [pasar, sekolah, balai],
      [distance('l-pasar', 'l-sd', 4800)],
      [distance('l-sd', 'l-pasar', 5200, true)],
    );

    expect(rows.map((row) => row.target.id)).toEqual(['l-sd', 'l-balai']);
    expect(rows[0]?.outbound?.meters).toBe(4800);
    expect(rows[0]?.inbound).toMatchObject({ meters: 5200, isManual: true });
    expect(rows[1]).toMatchObject({ outbound: undefined, inbound: undefined });
  });
});

describe('parseKilometres', () => {
  it.each([
    ['4,8', 4800],
    ['4.8', 4800],
    [' 12 ', 12000],
    ['0,0015', 2],
    ['1000', 1_000_000],
  ])('"%s" km → %i meter', (text, meters) => {
    expect(parseKilometres(text)).toBe(meters);
  });

  it.each(['', '0', '-1', 'dua', '1000,1', '1.200,5'])('menolak "%s"', (text) => {
    expect(parseKilometres(text)).toBeNull();
  });
});
