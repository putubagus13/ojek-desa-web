import { remainingTime } from '@/lib/format';
import { order } from '@/test/orders';
import { dispatchAction, noticeText, scheduledNotice } from './dispatch.rules';

const round = { id: 'r-1', attempt: 1, closesAt: '2026-12-07T07:00:30.000Z', interestCount: 0 };

describe('dispatchAction (mengikuti aturan dispatch backend)', () => {
  it.each([
    ['NEW', null],
    ['CONFIRMED', 'send'],
    ['WAITING_DRIVER', 'resend'],
    ['ASSIGNED', null],
    ['ON_TRIP', null],
    ['COMPLETED', null],
    ['CANCELLED', null],
  ] as const)('%s tanpa ronde terbuka → %s', (status, expected) => {
    expect(dispatchAction(order({ status }))).toBe(expected);
  });

  it('tidak menawarkan kirim saat ronde masih terbuka', () => {
    expect(dispatchAction(order({ status: 'WAITING_DRIVER', round }))).toBeNull();
  });

  it('tidak menawarkan kirim selama menunggu transfer (FR-ORD-05)', () => {
    expect(dispatchAction(order({ status: 'CONFIRMED', locked: true }))).toBeNull();
  });
});

describe('remainingTime', () => {
  const closesAt = '2026-12-07T07:30:00.000Z';
  const at = (msBefore: number) => Date.parse(closesAt) - msBefore;

  it.each([
    [25_000, '0:25'],
    [24_200, '0:25'],
    [65_000, '1:05'],
    [1_800_000, '30:00'],
  ])('%i ms lagi → %s', (msBefore, expected) => {
    expect(remainingTime(closesAt, at(msBefore))).toBe(expected);
  });

  it('null bila waktunya sudah habis', () => {
    expect(remainingTime(closesAt, at(0))).toBeNull();
    expect(remainingTime(closesAt, at(-5_000))).toBeNull();
  });
});

describe('order terjadwal (FR-ORD-10)', () => {
  const scheduledAt = '2026-12-07T07:00:00.000Z';
  const before = Date.parse('2026-12-07T01:00:00.000Z');
  const confirmed = order({ status: 'CONFIRMED', scheduledAt });

  it('dikirim sekian menit sebelum waktu jemput', () => {
    expect(scheduledNotice(confirmed, 60, before)).toEqual({
      at: '2026-12-07T06:00:00.000Z',
      due: false,
      waitingFor: null,
    });
  });

  it('menyebut apa yang masih ditunggu', () => {
    const fresh = order({ status: 'NEW', scheduledAt });
    const locked = order({ status: 'NEW', scheduledAt, locked: true });

    expect(scheduledNotice(fresh, 60, before)?.waitingFor).toBe('confirm');
    expect(scheduledNotice(locked, 60, before)?.waitingFor).toBe('transfer');
  });

  it('tidak berlaku untuk order sekarang atau yang sudah dikirim', () => {
    expect(scheduledNotice(order({ status: 'CONFIRMED' }), 60, before)).toBeNull();
    expect(
      scheduledNotice(order({ status: 'WAITING_DRIVER', scheduledAt }), 60, before),
    ).toBeNull();
  });

  it('menulis jam menurut zona waktu, atau "sebentar lagi" bila sudah lewat', () => {
    const now = new Date(before);
    const later = scheduledNotice(confirmed, 60, before)!;
    const due = scheduledNotice(confirmed, 600, before)!;

    expect(noticeText(later, 'Asia/Jakarta', now)).toBe(
      'Akan dikirim otomatis ke driver pukul 13.00.',
    );
    expect(noticeText({ ...later, waitingFor: 'transfer' }, 'Asia/Jakarta', now)).toBe(
      'Akan dikirim otomatis ke driver pukul 13.00, setelah transfer diterima.',
    );
    expect(noticeText(due, 'Asia/Jakarta', now)).toBe(
      'Akan dikirim otomatis ke driver sebentar lagi.',
    );
  });
});
