import type { Role } from '@/features/auth/api';

/** Halaman yang boleh dibuka tiap peran (PRD 4); dipakai menu dan penjaga rute. */
export const PAGE_ROLES = {
  orders: ['OWNER', 'ADMIN'],
  drivers: ['OWNER', 'ADMIN', 'COORDINATOR'],
  driverAccounts: ['OWNER', 'ADMIN'],
  shifts: ['OWNER', 'ADMIN'],
  masterData: ['OWNER'],
  settings: ['OWNER'],
  users: ['OWNER'],
} as const satisfies Record<string, readonly Role[]>;

export const NAV_ITEMS: readonly { to: string; label: string; roles: readonly Role[] }[] = [
  { to: '/', label: 'Papan Order', roles: PAGE_ROLES.orders },
  { to: '/drivers', label: 'Driver', roles: PAGE_ROLES.drivers },
  { to: '/shifts', label: 'Shift', roles: PAGE_ROLES.shifts },
  { to: '/master/zones', label: 'Zona', roles: PAGE_ROLES.masterData },
  { to: '/master/landmarks', label: 'Patokan', roles: PAGE_ROLES.masterData },
  { to: '/settings', label: 'Pengaturan', roles: PAGE_ROLES.settings },
  { to: '/users', label: 'Akun', roles: PAGE_ROLES.users },
];
