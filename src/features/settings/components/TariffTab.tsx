import { SectionCard } from '@/components/shared/SectionCard';
import { QuoteSimulator } from '@/features/tariff/components/QuoteSimulator';
import { hintOf, TABS } from '../labels';
import type { Setting } from '../settings.rules';
import { GroupCards } from './GroupCards';
import { KmFareForm } from './KmFareForm';

export function TariffTab({ settings }: { settings: Setting[] }) {
  const fares = settings.find((item) => item.key === 'tariff.kmFares');

  return (
    <>
      {fares && Array.isArray(fares.value) && (
        <SectionCard title="Tarif per km">
          <p className="text-sm text-muted-foreground">{hintOf(fares.key, fares.description)}</p>
          <KmFareForm fares={fares.value} />
        </SectionCard>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <GroupCards settings={settings} groups={TABS[0].groups} />
        <SectionCard title="Simulasi tarif">
          <QuoteSimulator />
        </SectionCard>
      </div>
    </>
  );
}
