import { Page } from '@/components/shared/Page';
import { DriverTabs } from '../components/DriverTabs';
import { LiveDriverPanel } from '../components/LiveDriverPanel';

export function DriversPage() {
  return (
    <Page title="Driver">
      <DriverTabs />
      <LiveDriverPanel />
    </Page>
  );
}
