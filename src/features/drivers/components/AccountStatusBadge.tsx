import { StatusBadge } from '@/components/shared/StatusBadge';
import type { Driver } from '../api';
import { ACCOUNT_STATUS_LABEL, ACCOUNT_STATUS_TONE } from '../driver.rules';

export function AccountStatusBadge({ status }: { status: Driver['accountStatus'] }) {
  return (
    <StatusBadge tone={ACCOUNT_STATUS_TONE[status]}>{ACCOUNT_STATUS_LABEL[status]}</StatusBadge>
  );
}
