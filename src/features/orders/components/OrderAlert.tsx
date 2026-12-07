import { cn } from '@/lib/utils';
import type { Order } from '../api';

export function OrderAlert({ alert, className }: { alert: Order['alert']; className: string }) {
  if (!alert) return null;
  return (
    <p role="alert" className={cn('font-medium text-destructive', className)}>
      {alert.message}
    </p>
  );
}
