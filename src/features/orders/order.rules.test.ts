import { order } from '@/test/orders';
import { BOARD_COLUMNS, groupByColumn, minutesSince, todayIn } from './order.rules';

describe('todayIn', () => {
  it('memakai tanggal menurut zona waktu aplikasi, bukan UTC', () => {
    const now = new Date('2026-12-07T17:30:00Z');

    expect(todayIn('Asia/Jakarta', now)).toBe('2026-12-08');
    expect(todayIn('UTC', now)).toBe('2026-12-07');
  });
});

describe('minutesSince', () => {
  it('membulatkan ke bawah dan tidak pernah negatif', () => {
    const now = new Date('2026-12-07T10:00:00Z').getTime();

    expect(minutesSince('2026-12-07T09:54:01Z', now)).toBe(5);
    // Jam perangkat sedikit tertinggal dari server.
    expect(minutesSince('2026-12-07T10:00:30Z', now)).toBe(0);
  });
});

describe('groupByColumn', () => {
  const ids = (columns: ReturnType<typeof groupByColumn>, title: string) =>
    columns.find((column) => column.title === title)?.orders.map((item) => item.id);

  it('menempatkan setiap status di kolomnya, selesai dan batal jadi satu', () => {
    const columns = groupByColumn([
      order({ id: 'a', status: 'NEW' }),
      order({ id: 'b', status: 'ON_TRIP' }),
      order({ id: 'c', status: 'COMPLETED', statusChangedAt: '2026-12-07T03:00:00Z' }),
      order({ id: 'd', status: 'CANCELLED', statusChangedAt: '2026-12-07T02:00:00Z' }),
    ]);

    expect(columns).toHaveLength(BOARD_COLUMNS.length);
    expect(ids(columns, 'Baru')).toEqual(['a']);
    expect(ids(columns, 'Dalam perjalanan')).toEqual(['b']);
    expect(ids(columns, 'Selesai & batal')).toEqual(['c', 'd']);
    expect(ids(columns, 'Dikonfirmasi')).toEqual([]);
  });

  it('yang paling lama menunggu di atas; yang sudah selesai, terbaru di atas', () => {
    const early = '2026-12-07T01:00:00Z';
    const late = '2026-12-07T02:00:00Z';
    const columns = groupByColumn([
      order({ id: 'baru', status: 'NEW', statusChangedAt: late }),
      order({ id: 'lama', status: 'NEW', statusChangedAt: early }),
      order({ id: 'tadi', status: 'COMPLETED', statusChangedAt: early }),
      order({ id: 'barusan', status: 'COMPLETED', statusChangedAt: late }),
    ]);

    expect(ids(columns, 'Baru')).toEqual(['lama', 'baru']);
    expect(ids(columns, 'Selesai & batal')).toEqual(['barusan', 'tadi']);
  });
});
