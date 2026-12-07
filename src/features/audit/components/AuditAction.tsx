import { StatusBadge } from '@/components/shared/StatusBadge';
import type { AuditEntry } from '../api';
import { actionLabel } from '../audit.rules';
import { AuditDetails } from './AuditDetails';

export function AuditAction({ entry, actor }: { entry: AuditEntry; actor: string }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <p className="font-medium">{actionLabel(entry.action)}</p>
      {entry.elevated && <StatusBadge tone="warning">Kunci Dispatch</StatusBadge>}
      {/* Di HP kolom Siapa dan Alasan disembunyikan; isinya pindah ke sini. */}
      <p className="text-xs text-muted-foreground sm:hidden">
        {actor}
        {entry.reason && ` — ${entry.reason}`}
      </p>
      <AuditDetails entry={entry} />
    </div>
  );
}
