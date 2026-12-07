import { zonedToIso } from '@/features/orders/order-form.rules';
import { ACTION_LABEL, ENTITY_LABEL } from './audit.labels';

const MS_PER_DAY = 86_400_000;

export interface AuditFilter {
  userId: string;
  entity: string;
  /** Tanggal `YYYY-MM-DD` menurut zona waktu aplikasi; '' berarti tanpa batas. */
  from: string;
  to: string;
}

export interface AuditParams {
  userId?: string;
  entity?: string;
  from?: string;
  to?: string;
}

export const actionLabel = (action: string): string => ACTION_LABEL[action] ?? action;
export const entityLabel = (entity: string): string => ENTITY_LABEL[entity] ?? entity;

export const isReversed = ({ from, to }: AuditFilter): boolean =>
  from !== '' && to !== '' && from > to;

const startOfDay = (date: string, timeZone: string): string =>
  zonedToIso(`${date}T00:00`, timeZone);

/** Backend menyaring dengan waktu, bukan tanggal: batas akhir adalah milidetik terakhir hari itu. */
const endOfDay = (date: string, timeZone: string): string =>
  new Date(Date.parse(startOfDay(date, timeZone)) + MS_PER_DAY - 1).toISOString();

export function auditParams(filter: AuditFilter, timeZone: string): AuditParams {
  const { userId, entity, from, to } = filter;
  return {
    ...(userId && { userId }),
    ...(entity && { entity }),
    ...(from && { from: startOfDay(from, timeZone) }),
    ...(to && { to: endOfDay(to, timeZone) }),
  };
}
