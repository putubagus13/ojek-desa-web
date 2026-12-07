import type { RouteObject } from 'react-router';
import { RequireRole } from '@/features/auth/components/RequireRole';
import { RequireSession } from '@/features/auth/components/RequireSession';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { ZonesPage } from '@/features/master-data/pages/ZonesPage';
import { SettingsPage } from '@/features/settings/pages/SettingsPage';
import { NewOrderPanel } from '@/features/orders/components/NewOrderPanel';
import { OrderDetailPanel } from '@/features/orders/components/OrderDetailPanel';
import { DriverProfilePage } from '@/features/drivers/pages/DriverProfilePage';
import { DriversPage } from '@/features/drivers/pages/DriversPage';
import { ManageDriversPage } from '@/features/drivers/pages/ManageDriversPage';
import { AuditPage } from '@/features/audit/pages/AuditPage';
import { ReportsPage } from '@/features/reports/pages/ReportsPage';
import { ShiftsPage } from '@/features/shifts/pages/ShiftsPage';
import { UsersPage } from '@/features/users/pages/UsersPage';
import { AppLayout } from './AppLayout';
import { HomeRoute } from './HomeRoute';
import { LandmarksRoute } from './LandmarksRoute';
import { PAGE_ROLES } from './navigation';
import { NotFoundPage } from './NotFoundPage';

/** Rute (PRD 14). Halaman lain ditambahkan oleh sprint yang membangunnya. */
const pages: RouteObject[] = [
  {
    path: '/',
    element: <HomeRoute />,
    // Panel order tampil di atas papan (PRD 14).
    children: [
      {
        element: <RequireRole roles={PAGE_ROLES.orders} />,
        children: [
          { path: 'orders/new', element: <NewOrderPanel /> },
          { path: 'orders/:id', element: <OrderDetailPanel /> },
        ],
      },
    ],
  },
  {
    element: <RequireRole roles={PAGE_ROLES.drivers} />,
    children: [{ path: '/drivers', element: <DriversPage /> }],
  },
  {
    element: <RequireRole roles={PAGE_ROLES.driverAccounts} />,
    children: [
      { path: '/drivers/manage', element: <ManageDriversPage /> },
      { path: '/drivers/:id', element: <DriverProfilePage /> },
    ],
  },
  {
    element: <RequireRole roles={PAGE_ROLES.shifts} />,
    children: [{ path: '/shifts', element: <ShiftsPage /> }],
  },
  {
    element: <RequireRole roles={PAGE_ROLES.reports} />,
    children: [{ path: '/reports', element: <ReportsPage /> }],
  },
  {
    element: <RequireRole roles={PAGE_ROLES.audit} />,
    children: [{ path: '/audit', element: <AuditPage /> }],
  },
  {
    element: <RequireRole roles={PAGE_ROLES.masterData} />,
    children: [
      { path: '/master/zones', element: <ZonesPage /> },
      { path: '/master/landmarks', element: <LandmarksRoute /> },
    ],
  },
  {
    element: <RequireRole roles={PAGE_ROLES.settings} />,
    children: [{ path: '/settings', element: <SettingsPage /> }],
  },
  {
    element: <RequireRole roles={PAGE_ROLES.users} />,
    children: [{ path: '/users', element: <UsersPage /> }],
  },
];

export const routes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  { element: <RequireSession />, children: [{ element: <AppLayout />, children: pages }] },
  { path: '*', element: <NotFoundPage /> },
];
