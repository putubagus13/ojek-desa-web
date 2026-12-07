import { Page } from '@/components/shared/Page';
import { AuditList } from '../components/AuditList';

/** Jejak semua aksi tulis admin, hanya OWNER (FR-AUD-01). */
export function AuditPage() {
  return (
    <Page title="Audit log">
      <AuditList />
    </Page>
  );
}
