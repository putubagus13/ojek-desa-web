import { Page } from '@/components/shared/Page';
import { AutoModeNote } from '@/features/dispatch/components/AutoModeNote';
import { Outlet } from 'react-router';
import { ApiStatusCard } from '@/features/health/components/ApiStatusCard';
import { NewOrderButton } from '../components/NewOrderButton';
import { OrderBoard } from '../components/OrderBoard';

export function OrderBoardPage() {
  return (
    <Page
      title="Papan Order"
      actions={
        <>
          <AutoModeNote />
          <NewOrderButton />
        </>
      }
      wide
    >
      <OrderBoard />
      <ApiStatusCard />
      <Outlet />
    </Page>
  );
}
