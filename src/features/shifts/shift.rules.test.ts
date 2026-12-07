import type { components } from '@/lib/api/schema';
import { adminUser, ownerUser } from '@/test/fixtures';
import { describeShiftStatus, findPendingHandover } from './shift.rules';

type Shift = components['schemas']['ShiftListResponseDto']['data'][number];

const shift = (overrides: Partial<Shift>): Shift => ({
  id: 's-1',
  userId: 'u-budi',
  adminName: 'Budi',
  startedAt: '2026-12-07T01:00:00.000Z',
  endedAt: '2026-12-07T05:00:00.000Z',
  lateMinutes: 0,
  handoverNote: 'Ada order terjadwal',
  handoverReadAt: null,
  summary: { durationMinutes: 240 },
  ...overrides,
});

describe('findPendingHandover', () => {
  it('memilih catatan terbaru dari admin lain yang belum dibaca', () => {
    const shifts = [shift({ id: 'baru' }), shift({ id: 'lama' })];

    expect(findPendingHandover(shifts, adminUser.id)?.id).toBe('baru');
  });

  it.each([
    ['milik sendiri', { userId: adminUser.id }],
    ['sudah dibaca', { handoverReadAt: '2026-12-07T06:00:00.000Z' }],
    ['tanpa catatan', { handoverNote: null }],
    ['shift masih berjalan', { endedAt: null }],
  ])('melewati catatan %s', (_label, overrides) => {
    expect(findPendingHandover([shift(overrides)], adminUser.id)).toBeNull();
  });
});

describe('describeShiftStatus', () => {
  const running = shift({ endedAt: null });

  it.each([
    ['admin tanpa shift berjalan', null, adminUser, 'Belum mulai shift'],
    ['admin yang bertugas', { ...running, userId: adminUser.id }, adminUser, 'Shift Anda aktif'],
    ['admin saat orang lain bertugas', running, adminUser, 'Shift dipegang Budi'],
    ['owner tanpa shift berjalan', null, ownerUser, 'Tidak ada admin bertugas'],
    ['owner saat ada yang bertugas', running, ownerUser, 'Bertugas: Budi'],
  ])('%s', (_label, current, user, expected) => {
    expect(describeShiftStatus(current, user)).toBe(expected);
  });
});
