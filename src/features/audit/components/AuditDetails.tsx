import type { AuditEntry } from '../api';
import { entityLabel } from '../audit.rules';

/** Isi yang dikirim dan keadaan sebelumnya, apa adanya (data sensitif sudah dibuang backend). */
export function AuditDetails({ entry }: { entry: AuditEntry }) {
  return (
    <details className="text-xs text-muted-foreground">
      <summary className="cursor-pointer">Rincian</summary>
      <p>
        {entityLabel(entry.entity)} {entry.entityId}
      </p>
      {entry.data != null && (
        <pre className="mt-1 max-w-md rounded-md bg-muted p-2 break-all whitespace-pre-wrap">
          {JSON.stringify(entry.data, null, 2)}
        </pre>
      )}
      {entry.ip && <p>IP {entry.ip}</p>}
    </details>
  );
}
