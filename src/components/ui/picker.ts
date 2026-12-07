import type { Ref } from 'react';

export interface Option {
  value: string;
  label: string;
}

/** Props bersama `Select` dan `Combobox`; cocok langsung dengan `field` dari react-hook-form. */
export interface PickerProps {
  value: string;
  onChange: (value: string) => void;
  options: readonly Option[];
  id?: string;
  'aria-label'?: string;
  disabled?: boolean;
  className?: string;
  onBlur?: () => void;
  ref?: Ref<HTMLButtonElement>;
}

export const TRIGGER_CLASS =
  'flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-md border bg-card px-3 text-left text-sm shadow-xs outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50';

/** z-50 setara Dialog dan Sheet: dirender belakangan, jadi tampil di atas keduanya. */
export const POPUP_CLASS = 'z-50 overflow-hidden rounded-lg border bg-card shadow-lg';

export const ITEM_CLASS =
  'flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-sm outline-none select-none';
