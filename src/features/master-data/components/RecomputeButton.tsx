import { Button } from '@/components/ui/button';
import type { Landmark } from '../api';
import { useRecomputeDistances } from '../hooks';

export function RecomputeButton({ landmarks }: { landmarks: Landmark[] }) {
  const recompute = useRecomputeDistances();
  const nameOf = new Map(landmarks.map((item) => [item.id, item.name]));
  const result = recompute.data;

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={recompute.isPending}
        onClick={() => recompute.mutate()}
      >
        {recompute.isPending ? 'Menghitung…' : 'Hitung ulang jarak'}
      </Button>
      {result && (
        <div role="status" aria-label="Hasil hitung ulang" className="text-sm">
          <p>
            {result.computed} pasangan dihitung, {result.skippedManual} koreksi manual
            dipertahankan.
          </p>
          {result.unreachable.length > 0 && (
            <ul className="list-disc pl-5 text-destructive">
              {result.unreachable.map(({ fromId, toId }) => (
                <li key={`${fromId}-${toId}`}>
                  Tidak terhubung lewat jalan: {nameOf.get(fromId)} → {nameOf.get(toId)}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
