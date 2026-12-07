import { useState } from 'react';
import { Input } from '@/components/ui/input';
import type { Landmark } from '../api';
import { LandmarkList } from './LandmarkList';
import { LandmarkMap } from './LandmarkMap';
import { ZoneSelect } from './ZoneSelect';

/** Daftar dan peta memakai saringan yang sama. API patokan tidak berpaginasi. */
export function LandmarkBrowser({ landmarks }: { landmarks: Landmark[] }) {
  const [zoneId, setZoneId] = useState('');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const needle = search.trim().toLowerCase();
  const shown = landmarks.filter(
    (item) => (!zoneId || item.zoneId === zoneId) && item.name.toLowerCase().includes(needle),
  );
  // Menekan patokan yang sama lagi melepas pilihan, sehingga peta menampilkan semuanya.
  const select = (id: string) => setSelectedId((current) => (current === id ? '' : id));
  const choice = { landmarks: shown, selectedId, onSelect: select };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <ZoneSelect
            aria-label="Saring zona"
            emptyLabel="Semua zona"
            className="sm:w-52"
            value={zoneId}
            onChange={setZoneId}
          />
          <Input
            aria-label="Cari patokan"
            placeholder="Cari patokan"
            className="sm:max-w-56"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <LandmarkList {...choice} />
      </div>
      <div className="order-first lg:sticky lg:top-24 lg:order-none">
        <LandmarkMap {...choice} />
      </div>
    </div>
  );
}
