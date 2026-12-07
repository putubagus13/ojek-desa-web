import { ActionDialog } from '@/components/shared/ActionDialog';
import { Button } from '@/components/ui/button';

interface DeleteDialogProps {
  title: string;
  pending: boolean;
  /** Panggil `close` hanya bila server menerima; bila ditolak dialog tetap terbuka. */
  onConfirm: (close: () => void) => void;
}

export function DeleteDialog({ title, pending, onConfirm }: DeleteDialogProps) {
  return (
    <ActionDialog
      triggerLabel="Hapus"
      triggerVariant="outline"
      title={title}
      description="Data yang dihapus tidak bisa dikembalikan."
    >
      {(close) => (
        <Button disabled={pending} onClick={() => onConfirm(close)}>
          Ya, hapus
        </Button>
      )}
    </ActionDialog>
  );
}
