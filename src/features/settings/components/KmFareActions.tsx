import { Button } from '@/components/ui/button';

/** Sama dengan `MAX_TARIFF_KM` backend. */
const MAX_KM = 100;

interface KmFareActionsProps {
  count: number;
  disabled: boolean;
  onAdd: () => void;
  onRemove: () => void;
}

export function KmFareActions({ count, disabled, onAdd, onRemove }: KmFareActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" size="sm" disabled={count >= MAX_KM} onClick={onAdd}>
        Tambah km
      </Button>
      <Button type="button" variant="outline" size="sm" disabled={count <= 1} onClick={onRemove}>
        Hapus km terakhir
      </Button>
      <Button type="submit" size="sm" disabled={disabled}>
        Simpan tarif
      </Button>
    </div>
  );
}
