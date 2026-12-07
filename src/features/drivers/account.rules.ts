import type { Driver } from './api';

type AccountStatus = Driver['accountStatus'];

/** Mengikuti `canTransitionAccount` di backend (FR-DRV-03). */
const CAN_ACTIVATE: readonly AccountStatus[] = ['LINKED', 'SUSPENDED', 'INACTIVE', 'ON_LEAVE'];
const CAN_SUSPEND: readonly AccountStatus[] = ['LINKED', 'ACTIVE', 'ON_LEAVE'];

export function accountActions({ accountStatus, linked }: Driver) {
  return {
    activate: linked && CAN_ACTIVATE.includes(accountStatus),
    suspend: CAN_SUSPEND.includes(accountStatus),
  };
}
