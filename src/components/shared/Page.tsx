import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageProps {
  title: string;
  /** Tombol utama halaman, di kanan judul. */
  actions?: ReactNode;
  /** Pakai seluruh lebar layar; halaman biasa dibatasi supaya tetap nyaman dibaca. */
  wide?: boolean;
  children: ReactNode;
}

export function Page({ title, actions, wide = false, children }: PageProps) {
  return (
    <div className={cn('mx-auto flex w-full flex-col gap-6', !wide && 'max-w-6xl')}>
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {actions}
      </div>
      {children}
    </div>
  );
}
