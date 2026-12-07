import { ErrorState } from '@/components/shared/ErrorState';
import { Page } from '@/components/shared/Page';
import { Tabs, type Tab } from '@/components/shared/Tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { DispatchModeCard } from '@/features/dispatch/components/DispatchModeCard';
import { toApiError } from '@/lib/api/errors';
import { GroupCards } from '../components/GroupCards';
import { TariffTab } from '../components/TariffTab';
import { useSettings } from '../hooks';
import { TABS } from '../labels';
import type { Setting } from '../settings.rules';

const tabsOf = (settings: Setting[]): Tab[] =>
  TABS.map(({ id, label, groups }) => ({
    id,
    label,
    content:
      id === 'tariff' ? (
        <TariffTab settings={settings} />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          {id === 'dispatch' && <DispatchModeCard />}
          <GroupCards settings={settings} groups={groups} />
        </div>
      ),
  }));

export function SettingsPage() {
  const settings = useSettings();

  return (
    <Page title="Pengaturan">
      {settings.isError && (
        <ErrorState
          message={toApiError(settings.error).message}
          onRetry={() => void settings.refetch()}
        />
      )}
      {settings.isPending && <Skeleton className="h-48 w-full" />}
      {settings.data && <Tabs label="Bagian pengaturan" tabs={tabsOf(settings.data)} />}
    </Page>
  );
}
