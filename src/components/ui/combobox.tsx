import * as Popover from '@radix-ui/react-popover';
import { ChevronsUpDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { ComboboxList, type ComboboxListProps } from './combobox-list';
import { POPUP_CLASS, TRIGGER_CLASS, type PickerProps } from './picker';

export type ComboboxProps = PickerProps &
  Pick<ComboboxListProps, 'footer' | 'searchPlaceholder'> & { placeholder: string };

/** Pilihan yang bisa diketik untuk dicari, untuk daftar panjang seperti patokan. */
export function Combobox(props: ComboboxProps) {
  const { value, onChange, options, footer, placeholder, searchPlaceholder, ...rest } = props;
  const { className, ref, ...trigger } = rest;
  const [open, setOpen] = useState(false);
  const selected = [...options, ...(footer ? [footer] : [])].find((item) => item.value === value);
  const choose = (next: string) => {
    onChange(next);
    setOpen(false);
  };

  return (
    // `modal`: tanpa ini daftar di dalam dialog tidak bisa digulir.
    <Popover.Root modal open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        ref={ref}
        {...trigger}
        type="button"
        role="combobox"
        className={cn(TRIGGER_CLASS, className)}
      >
        <span className={cn('truncate', !selected && 'text-muted-foreground')}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronsUpDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          className={cn(POPUP_CLASS, 'w-(--radix-popover-trigger-width) min-w-56')}
        >
          <ComboboxList {...{ value, options, footer, searchPlaceholder }} onSelect={choose} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
