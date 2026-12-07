import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/features/auth/hooks';
import { useCurrentShift, useMarkHandoverRead, useShiftHistory } from '../hooks';
import { findPendingHandover } from '../shift.rules';

/** Hanya tampil bagi admin yang sedang bertugas: API menolak penandaan di luar shift. */
export function PendingHandoverCard() {
  const user = useCurrentUser();
  const current = useCurrentShift();
  const history = useShiftHistory(1);
  const markRead = useMarkHandoverRead();
  const pending = findPendingHandover(history.data?.data ?? [], user.id);

  if (!pending || current.data?.userId !== user.id) return null;

  return (
    <section
      aria-labelledby="handover-title"
      className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-card p-5"
    >
      <h2 id="handover-title" className="font-semibold">
        Catatan serah terima dari {pending.adminName}
      </h2>
      <p className="text-sm whitespace-pre-wrap">{pending.handoverNote}</p>
      <Button
        size="sm"
        className="self-start"
        disabled={markRead.isPending}
        onClick={() => markRead.mutate(pending.id)}
      >
        Sudah dibaca
      </Button>
    </section>
  );
}
