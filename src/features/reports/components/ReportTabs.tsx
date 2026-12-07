import { useState } from 'react';
import { Tabs } from '@/components/shared/Tabs';
import { lastSevenDays } from '../report.rules';
import { DailyTab } from './DailyTab';
import { DriversTab } from './DriversTab';
import { ShiftsTab } from './ShiftsTab';

/**
 * Pilihan tanggal disimpan di sini: hanya laporan yang terbuka yang diminta ke server, dan rentang
 * yang sama dipakai laporan driver dan shift.
 */
export function ReportTabs({ today }: { today: string }) {
  const [date, setDate] = useState(today);
  const [range, setRange] = useState(() => lastSevenDays(today));
  const ranged = { range, onChange: setRange };

  return (
    <Tabs
      activeOnly
      label="Jenis laporan"
      tabs={[
        { id: 'daily', label: 'Harian', content: <DailyTab date={date} onChange={setDate} /> },
        { id: 'drivers', label: 'Driver', content: <DriversTab {...ranged} /> },
        { id: 'shifts', label: 'Shift admin', content: <ShiftsTab {...ranged} /> },
      ]}
    />
  );
}
