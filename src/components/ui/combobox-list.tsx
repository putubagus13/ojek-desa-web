import { Command } from 'cmdk';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ITEM_CLASS, type Option } from './picker';

export interface ComboboxListProps {
  value: string;
  options: readonly Option[];
  /** Pilihan yang selalu terlihat di bawah daftar, apa pun yang diketik. */
  footer?: Option;
  searchPlaceholder: string;
  onSelect: (value: string) => void;
}

// Pencarian bawaan cmdk ikut mencocokkan `value`, yaitu id; di sini hanya nama yang dicari.
const byLabel = (_id: string, search: string, keywords?: string[]) =>
  (keywords ?? []).join(' ').toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0;

type ItemProps = { option: Option; selected: boolean; onSelect: (value: string) => void };

function Item({ option, selected, onSelect, pinned }: ItemProps & { pinned?: boolean }) {
  return (
    <Command.Item
      value={option.value}
      keywords={[option.label]}
      forceMount={pinned}
      onSelect={() => onSelect(option.value)}
      className={cn(ITEM_CLASS, 'data-[selected=true]:bg-muted', selected && 'font-medium')}
    >
      {option.label}
      {selected && <Check aria-hidden className="size-4 text-primary" />}
    </Command.Item>
  );
}

export function ComboboxList(props: ComboboxListProps) {
  const { value, options, footer, searchPlaceholder, onSelect } = props;

  return (
    <Command filter={byLabel} label={searchPlaceholder}>
      <Command.Input
        placeholder={searchPlaceholder}
        className="h-10 w-full border-b bg-transparent px-3 text-sm outline-none"
      />
      <Command.List className="max-h-60 overflow-y-auto p-1">
        <Command.Empty className="px-2.5 py-2 text-sm text-muted-foreground">
          Tidak ada yang cocok.
        </Command.Empty>
        {options.map((option) => (
          <Item
            key={option.value}
            option={option}
            selected={option.value === value}
            onSelect={onSelect}
          />
        ))}
      </Command.List>
      {footer && (
        <div className="border-t p-1">
          <Item pinned option={footer} selected={footer.value === value} onSelect={onSelect} />
        </div>
      )}
    </Command>
  );
}
