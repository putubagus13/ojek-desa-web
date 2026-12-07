import { Navigate } from 'react-router';
import { useCurrentUser } from '@/features/auth/hooks';
import { OrderBoardPage } from '@/features/orders/pages/OrderBoardPage';

/** Koordinator tidak punya Papan Order, jadi berandanya adalah panel driver. */
export function HomeRoute() {
  const { role } = useCurrentUser();
  if (role === 'COORDINATOR') return <Navigate to="/drivers" replace />;
  return <OrderBoardPage />;
}
