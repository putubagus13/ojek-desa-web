import { Page } from '@/components/shared/Page';
import { Outlet } from 'react-router';
import { ApiStatusCard } from '@/features/health/components/ApiStatusCard';
import { NewOrderButton } from '../components/NewOrderButton';
import { OrderBoard } from '../components/OrderBoard';

export function OrderBoardPage() {
  return (
    <Page title="Papan Order" actions={<NewOrderButton />} wide>
      <OrderBoard />
      <ApiStatusCard />
      <Outlet />
    </Page>
  );
}
