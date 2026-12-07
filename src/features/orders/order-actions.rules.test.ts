import { order } from '@/test/orders';
import { orderActions } from './order.rules';

describe('orderActions (mengikuti aturan status backend)', () => {
  it.each([
    ['NEW', { confirm: true, markPrepaid: false, edit: true, cancel: true }],
    ['CONFIRMED', { confirm: false, markPrepaid: false, edit: true, cancel: true }],
    ['WAITING_DRIVER', { confirm: false, markPrepaid: false, edit: false, cancel: true }],
    ['HEADING_PICKUP', { confirm: false, markPrepaid: false, edit: false, cancel: true }],
    ['ON_TRIP', { confirm: false, markPrepaid: false, edit: false, cancel: false }],
    ['COMPLETED', { confirm: false, markPrepaid: false, edit: false, cancel: false }],
    ['CANCELLED', { confirm: false, markPrepaid: false, edit: false, cancel: false }],
  ] as const)('%s', (status, expected) => {
    expect(orderActions(order({ status }))).toEqual(expected);
  });

  it('order terkunci menunggu transfer tidak bisa dikonfirmasi', () => {
    const locked = order({ locked: true, prepayRequired: true });

    expect(orderActions(locked)).toMatchObject({ confirm: false, markPrepaid: true });
  });
});
