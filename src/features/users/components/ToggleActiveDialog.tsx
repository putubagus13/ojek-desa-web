import { ActionDialog } from '@/components/shared/ActionDialog';
import { Button } from '@/components/ui/button';
import type { Account } from '../api';
import { useUpdateAccount } from '../hooks';

export function ToggleActiveDialog({ account }: { account: Account }) {
  const update = useUpdateAccount();
  const verb = account.isActive ? 'Nonaktifkan' : 'Aktifkan';
  const description = account.isActive
    ? 'Semua sesi login akun ini langsung diakhiri.'
    : 'Akun bisa dipakai masuk lagi.';

  return (
    <ActionDialog
      triggerLabel={verb}
      triggerVariant="outline"
      title={`${verb} ${account.name}?`}
      description={description}
    >
      {(close) => (
        <Button
          disabled={update.isPending}
          onClick={() =>
            update.mutate({ id: account.id, isActive: !account.isActive }, { onSuccess: close })
          }
        >
          Ya, {verb.toLowerCase()}
        </Button>
      )}
    </ActionDialog>
  );
}
