import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** `<select>` bawaan browser: cukup untuk pilihan pendek dan nyaman di HP. */
export function Select({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        className,
      )}
      {...props}
    />
  );
}
