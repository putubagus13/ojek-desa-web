import {
  Bike,
  ChartColumn,
  ClipboardList,
  Clock,
  Map,
  MapPin,
  ScrollText,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from '@/features/auth/api';

/** Halaman yang boleh dibuka tiap peran (PRD 4); dipakai menu dan penjaga rute. */
export const PAGE_ROLES = {
  orders: ['OWNER', 'ADMIN'],
  drivers: ['OWNER', 'ADMIN', 'COORDINATOR'],
  driverAccounts: ['OWNER', 'ADMIN'],
  shifts: ['OWNER', 'ADMIN'],
  reports: ['OWNER', 'ADMIN'],
  audit: ['OWNER'],
  masterData: ['OWNER'],
  settings: ['OWNER'],
  users: ['OWNER'],
} as const satisfies Record<string, readonly Role[]>;

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles: readonly Role[];
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Papan Order', icon: ClipboardList, roles: PAGE_ROLES.orders },
  { to: '/drivers', label: 'Driver', icon: Bike, roles: PAGE_ROLES.drivers },
  { to: '/shifts', label: 'Shift', icon: Clock, roles: PAGE_ROLES.shifts },
  { to: '/reports', label: 'Laporan', icon: ChartColumn, roles: PAGE_ROLES.reports },
  { to: '/master/zones', label: 'Zona', icon: Map, roles: PAGE_ROLES.masterData },
  { to: '/master/landmarks', label: 'Patokan', icon: MapPin, roles: PAGE_ROLES.masterData },
  { to: '/settings', label: 'Pengaturan', icon: Settings, roles: PAGE_ROLES.settings },
  { to: '/users', label: 'Akun', icon: Users, roles: PAGE_ROLES.users },
  { to: '/audit', label: 'Audit log', icon: ScrollText, roles: PAGE_ROLES.audit },
];
