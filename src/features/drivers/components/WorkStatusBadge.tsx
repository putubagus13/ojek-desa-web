import { StatusBadge } from '@/components/shared/StatusBadge';
import { WORK_STATUS_LABEL, WORK_STATUS_TONE, type WorkStatus } from '../driver.rules';

export function WorkStatusBadge({ status }: { status: WorkStatus }) {
  return <StatusBadge tone={WORK_STATUS_TONE[status]}>{WORK_STATUS_LABEL[status]}</StatusBadge>;
}
