import { ApiStatusCard } from '@/features/health/components/ApiStatusCard';
import { OrderBoard } from '../components/OrderBoard';

export function OrderBoardPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Papan Order</h1>
      <OrderBoard />
      <ApiStatusCard />
    </div>
  );
}
