import { useState } from 'react';
import { FormField } from '@/components/shared/FormField';
import { Select } from '@/components/ui/select';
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
          <Select
            id="origin"
            value={originId}
            onChange={(event) => setOriginId(event.target.value)}
          >
            <option value="">Pilih patokan asal</option>
            {landmarks.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      {origin && <DistanceTable origin={origin} landmarks={landmarks} />}
    </section>
  );
}
