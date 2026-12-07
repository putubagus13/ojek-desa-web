import { useState } from 'react';
import { FormField } from '@/components/shared/FormField';
import { Combobox } from '@/components/ui/combobox';
import type { Landmark } from '../api';
import { DistanceTable } from './DistanceTable';
import { RecomputeButton } from './RecomputeButton';

/** Ditampilkan per patokan asal: matriks penuh tidak terbaca di layar laptop. */
export function DistancePanel({ landmarks }: { landmarks: Landmark[] }) {
  const [originId, setOriginId] = useState('');
  const origin = landmarks.find((item) => item.id === originId);

  return (
    <section aria-labelledby="distance-title" className="flex flex-col gap-3">
      <h2 id="distance-title" className="font-semibold">
        Jarak antar patokan
      </h2>
      <RecomputeButton landmarks={landmarks} />
      <div className="max-w-xs">
        <FormField id="origin" label="Dari patokan">
          <Combobox
            id="origin"
            value={originId}
            onChange={setOriginId}
            options={landmarks.map((item) => ({ value: item.id, label: item.name }))}
            placeholder="Pilih patokan asal"
            searchPlaceholder="Cari patokan"
          />
        </FormField>
      </div>
      {origin && <DistanceTable origin={origin} landmarks={landmarks} />}
    </section>
  );
}
