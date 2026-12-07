import { SectionCard } from '@/components/shared/SectionCard';
import type { TABS } from '../labels';
import type { Setting } from '../settings.rules';
import { SettingsGroupForm } from './SettingsGroupForm';

interface GroupCardsProps {
  settings: Setting[];
  groups: (typeof TABS)[number]['groups'];
}

/** Satu kartu per kelompok; kelompok tanpa pengaturan tidak ditampilkan. */
export function GroupCards({ settings, groups }: GroupCardsProps) {
  return groups.map(({ group, title }) => {
    const items = settings.filter((item) => item.group === group && !Array.isArray(item.value));
    if (items.length === 0) return null;
    return (
      <SectionCard key={group} title={title}>
        <SettingsGroupForm settings={items} />
      </SectionCard>
    );
  });
}
