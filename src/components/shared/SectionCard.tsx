import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SectionCardProps {
  title: string;
  /** Tombol milik bagian ini, di kanan judul. */
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function SectionCard({ title, actions, className, children }: SectionCardProps) {
  return (
    <section
      aria-label={title}
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-5 shadow-xs',
        className,
      )}
    >
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
