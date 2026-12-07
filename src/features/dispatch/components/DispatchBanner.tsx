import { TriangleAlert } from 'lucide-react';
import { Link } from 'react-router';
import { TONE_BADGE } from '@/components/shared/tones';
import { useCurrentUser } from '@/features/auth/hooks';
import { cn } from '@/lib/utils';
import { useDispatchMode } from '../hooks';

/** Hanya tampil saat tidak normal; sistem tidak pernah berpindah mode sendiri (FR-DSP-09). */
export function DispatchBanner() {
  const { role } = useCurrentUser();
  const state = useDispatchMode().data;
  const manual = state?.mode === 'MANUAL';
  const broken = state?.bot.health === 'degraded';
  if (!manual && !broken) return null;

  return (
    <div
      role="status"
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-1 border-b px-4 py-2 text-sm sm:px-6 lg:px-8',
        broken ? TONE_BADGE.danger : TONE_BADGE.warning,
      )}
    >
      <TriangleAlert aria-hidden className="size-4" />
      {broken && <span className="font-medium">Bot bermasalah — pertimbangkan mode Manual.</span>}
      {manual && <span>Mode dispatch Manual: pilih driver sendiri untuk setiap order.</span>}
      {role === 'OWNER' && (
        <Link to="/settings" className="font-medium underline">
          Ubah mode
        </Link>
      )}
    </div>
  );
}
