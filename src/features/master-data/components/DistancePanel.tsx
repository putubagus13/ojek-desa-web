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
    <section aria-label="Jarak antar patokan" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-full sm:w-80">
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
        <RecomputeButton landmarks={landmarks} />
      </div>
      {origin ? (
        <DistanceTable origin={origin} landmarks={landmarks} />
      ) : (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          Pilih patokan asal untuk melihat dan mengoreksi jaraknya ke patokan lain.
        </p>
      )}
    </section>
  );
}
