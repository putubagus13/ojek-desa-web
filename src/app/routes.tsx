import type { RouteObject } from 'react-router';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { OrderBoardPage } from '@/features/orders/pages/OrderBoardPage';
import { AppLayout } from './AppLayout';
import { NotFoundPage } from './NotFoundPage';

/** Rute (PRD 14). Halaman lain ditambahkan oleh sprint yang membangunnya. */
export const routes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  { element: <AppLayout />, children: [{ path: '/', element: <OrderBoardPage /> }] },
  { path: '*', element: <NotFoundPage /> },
];
