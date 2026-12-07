import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ITEM_CLASS, POPUP_CLASS, TRIGGER_CLASS, type Option, type PickerProps } from './picker';

/** Radix menolak item bernilai '', padahal "Semua …" bernilai '' di aplikasi. */
const EMPTY = '__empty__';

function Item({ option }: { option: Option }) {
  return (
    <SelectPrimitive.Item
      value={option.value || EMPTY}
      className={cn(ITEM_CLASS, 'data-[highlighted]:bg-muted data-[state=checked]:font-medium')}
    >
      <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator>
        <Check className="size-4 text-primary" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

/** Pilihan pendek. Untuk daftar panjang yang perlu dicari, pakai `Combobox`. */
export function Select({ value, onChange, options, className, ref, ...trigger }: PickerProps) {
  const known = options.some((option) => option.value === value);
  // Radix mengirim '' dari <select> bayangannya saat daftar berubah; itu bukan pilihan pengguna.
  const change = (next: string) => next !== '' && onChange(next === EMPTY ? '' : next);

  return (
    <SelectPrimitive.Root value={known ? value || EMPTY : ''} onValueChange={change}>
      <SelectPrimitive.Trigger ref={ref} {...trigger} className={cn(TRIGGER_CLASS, className)}>
        <span className="truncate">
          <SelectPrimitive.Value />
        </span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          className={cn(
            POPUP_CLASS,
            'max-h-[min(18rem,var(--radix-select-content-available-height))] min-w-(--radix-select-trigger-width)',
          )}
        >
          <SelectPrimitive.Viewport className="p-1">
            {options.map((option) => (
              <Item key={option.value} option={option} />
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
