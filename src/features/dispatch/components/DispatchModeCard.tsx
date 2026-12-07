import { SectionCard } from '@/components/shared/SectionCard';
import { Skeleton } from '@/components/ui/skeleton';
import { ElevatedButton } from '@/features/elevation/components/ElevatedButton';
import { ElevationDialog } from '@/features/elevation/components/ElevationDialog';
import { useTimeZone } from '@/features/settings/hooks';
import { formatDateTime } from '@/lib/format';
import { setDispatchMode, type DispatchModeState } from '../api';
import { useDispatchMode } from '../hooks';

const LABEL = { AUTO: 'Otomatis', MANUAL: 'Manual' };
const EXPLANATION = {
  AUTO: 'Tombol utama di order adalah Kirim ke driver; bot yang memilih.',
  MANUAL: 'Tombol utama di order adalah Pilih driver; admin berizin yang memilih.',
};

function ModeDetails({ state }: { state: DispatchModeState }) {
  const timeZone = useTimeZone().data;
  const target = state.mode === 'AUTO' ? 'MANUAL' : 'AUTO';

  return (
    <div className="flex flex-col items-start gap-3 text-sm">
      <p className="text-lg font-semibold">{LABEL[state.mode]}</p>
      <p>{EXPLANATION[state.mode]}</p>
      {state.changedBy && state.changedAt && timeZone && (
        <p className="text-muted-foreground">
          Diubah {state.changedBy.name}, {formatDateTime(state.changedAt, timeZone)}
        </p>
      )}
      {/* Kunci per tujuan: dialog lama tidak boleh berbalik arah saat mode sudah diubah. */}
      <ElevatedButton
        key={target}
        label={`Ubah ke ${LABEL[target]}`}
        variant="outline"
        title={`Ubah mode dispatch ke ${LABEL[target]}`}
        description={EXPLANATION[target]}
      >
        {(close) => (
          <ElevationDialog
            submitLabel="Ubah mode"
            successMessage="Mode dispatch diubah"
            run={(reason) => setDispatchMode({ mode: target, reason })}
            onDone={close}
          />
        )}
      </ElevatedButton>
    </div>
  );
}

/** Mode global, hanya OWNER (FR-DSP-01, 08). */
export function DispatchModeCard() {
  const state = useDispatchMode().data;

  return (
    <SectionCard title="Mode dispatch">
      {state ? <ModeDetails state={state} /> : <Skeleton className="h-24 w-full" />}
    </SectionCard>
  );
}
