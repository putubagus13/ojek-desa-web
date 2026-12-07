import { order } from '@/test/orders';
import { driverAction, nextDriverStatus } from './manual.rules';

const round = { id: 'r-1', attempt: 1, closesAt: '2026-12-07T07:00:30.000Z', interestCount: 0 };

describe('driverAction (mengikuti aturan backend, FR-DSP-04 s.d. 06)', () => {
  it.each([
    ['NEW', null],
    ['CONFIRMED', 'assign'],
    ['WAITING_DRIVER', 'assign'],
    ['ASSIGNED', 'reassign'],
    ['HEADING_PICKUP', 'reassign'],
    ['ON_TRIP', null],
    ['COMPLETED', null],
    ['CANCELLED', null],
  ] as const)('%s → %s', (status, expected) => {
    expect(driverAction(order({ status }))).toBe(expected);
  });

  it('mengambil alih bila ronde otomatis sedang terbuka', () => {
    expect(driverAction(order({ status: 'WAITING_DRIVER', round }))).toBe('take-over');
  });

  it('tidak menetapkan driver selama menunggu transfer', () => {
    expect(driverAction(order({ status: 'CONFIRMED', locked: true }))).toBeNull();
  });
});

describe('nextDriverStatus (FR-DSP-07)', () => {
  it.each([
    ['CONFIRMED', null],
    ['WAITING_DRIVER', null],
    ['ASSIGNED', 'HEADING_PICKUP'],
    ['HEADING_PICKUP', 'ON_TRIP'],
    ['ON_TRIP', 'COMPLETED'],
    ['COMPLETED', null],
  ] as const)('%s → %s', (status, expected) => {
    expect(nextDriverStatus(status)).toBe(expected);
  });
});
