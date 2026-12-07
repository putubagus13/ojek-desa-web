import { driver } from '@/test/drivers';
import { accountActions } from './account.rules';

describe('aksi akun driver yang ditawarkan', () => {
  it.each([
    ['PENDING_ACTIVATION', false, { activate: false, suspend: false }],
    ['LINKED', true, { activate: true, suspend: true }],
    ['ACTIVE', true, { activate: false, suspend: true }],
    ['SUSPENDED', true, { activate: true, suspend: false }],
    ['ON_LEAVE', true, { activate: true, suspend: true }],
    ['INACTIVE', true, { activate: true, suspend: false }],
  ] as const)('%s', (accountStatus, linked, expected) => {
    expect(accountActions(driver({ accountStatus, linked }))).toEqual(expected);
  });

  it('tanpa Telegram tertaut tidak bisa diaktifkan', () => {
    expect(accountActions(driver({ accountStatus: 'SUSPENDED', linked: false })).activate).toBe(
      false,
    );
  });
});
