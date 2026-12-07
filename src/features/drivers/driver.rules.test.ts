import { KAJA, KELOD, liveDriver } from '@/test/drivers';
import { countByStatus, filterDrivers, waitingMinutes, zoneOptions } from './driver.rules';

const wayan = liveDriver();
const made = liveDriver({ id: 'd-made', workStatus: 'BUSY', zone: KELOD, readySince: null });
const nyoman = liveDriver({ id: 'd-nyoman', workStatus: 'OFF', zone: null, readySince: null });
const all = [wayan, made, nyoman];

describe('saringan panel driver', () => {
  it('tanpa saringan menampilkan semua sesuai urutan server', () => {
    expect(filterDrivers(all, { status: '', zoneId: '' })).toEqual(all);
  });

  it('menyaring menurut status kerja dan zona sekaligus', () => {
    expect(filterDrivers(all, { status: 'BUSY', zoneId: '' })).toEqual([made]);
    expect(filterDrivers(all, { status: '', zoneId: KAJA.id })).toEqual([wayan]);
    expect(filterDrivers(all, { status: 'BUSY', zoneId: KAJA.id })).toEqual([]);
  });

  it('pilihan zona berasal dari driver yang ada, sekali per zona, urut kode', () => {
    expect(zoneOptions([made, wayan, nyoman, wayan])).toEqual([KAJA, KELOD]);
  });
});

describe('ringkasan status', () => {
  it('menghitung setiap status, termasuk yang kosong', () => {
    expect(countByStatus([wayan, made, nyoman, wayan])).toEqual({
      READY: 2,
      BUSY: 1,
      BREAK: 0,
      UNRESPONSIVE: 0,
      OFF: 1,
    });
  });
});

describe('lama menunggu', () => {
  const now = new Date('2026-12-07T10:00:00Z').getTime();
  const since = '2026-12-07T09:30:00Z';

  it('dihitung dari waktu siap supaya terus berjalan di layar', () => {
    expect(waitingMinutes(liveDriver({ readySince: since }), now)).toBe(30);
  });

  it.each(['BUSY', 'BREAK', 'OFF', 'UNRESPONSIVE'] as const)(
    'tidak ada untuk driver %s',
    (workStatus) => {
      expect(waitingMinutes(liveDriver({ workStatus, readySince: since }), now)).toBeNull();
    },
  );
});
