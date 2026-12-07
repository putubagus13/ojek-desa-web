import { ErrorState } from '@/components/shared/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { QuoteSimulator } from '@/features/tariff/components/QuoteSimulator';
import { toApiError } from '@/lib/api/errors';
import { KmFareForm } from '../components/KmFareForm';
import { SettingsGroupForm } from '../components/SettingsGroupForm';
import { SettingsSection } from '../components/SettingsSection';
import { useSettings } from '../hooks';
import { GROUPS } from '../labels';
import type { Setting } from '../settings.rules';

function Sections({ settings }: { settings: Setting[] }) {
  const fares = settings.find((item) => item.key === 'tariff.kmFares')?.value;
  const groups = GROUPS.map(({ group, title }) => ({
    title,
    items: settings.filter((item) => item.group === group && !Array.isArray(item.value)),
  })).filter(({ items }) => items.length > 0);

  return (
    <>
      {Array.isArray(fares) && (
        <SettingsSection title="Tarif per km">
          <KmFareForm fares={fares} />
        </SettingsSection>
      )}
      <SettingsSection title="Simulasi tarif">
        <QuoteSimulator />
      </SettingsSection>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {groups.map(({ title, items }) => (
          <SettingsSection key={title} title={title}>
            <SettingsGroupForm settings={items} />
          </SettingsSection>
        ))}
      </div>
    </>
  );
}

export function SettingsPage() {
  const settings = useSettings();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Pengaturan</h1>
      {settings.isError && (
        <ErrorState
          message={toApiError(settings.error).message}
          onRetry={() => void settings.refetch()}
        />
      )}
      {settings.isPending && <Skeleton className="h-48 w-full" />}
      {settings.data && <Sections settings={settings.data} />}
    </div>
  );
}
