import { Outlet } from 'react-router';
import { ApiStatusCard } from '@/features/health/components/ApiStatusCard';
import { NewOrderButton } from '../components/NewOrderButton';
import { OrderBoard } from '../components/OrderBoard';

export function OrderBoardPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Papan Order</h1>
        <NewOrderButton />
      </div>
      <OrderBoard />
      <ApiStatusCard />
      <Outlet />
    </div>
  );
}
