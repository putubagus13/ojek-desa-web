import { ActionDialog } from '@/components/shared/ActionDialog';
import { Button } from '@/components/ui/button';
import { accountActions } from '../account.rules';
import type { Driver } from '../api';
import { useActivateDriver, useSuspendDriver } from '../hooks';
import { ActivationLinkPanel } from './ActivationLinkPanel';
import { SuspendDriverButton } from './SuspendDriverButton';

export function AccountActions({ driver, busy }: { driver: Driver; busy: boolean }) {
  const activate = useActivateDriver();
  const suspend = useSuspendDriver();
  const actions = accountActions(driver);

  return (
    <div className="flex flex-wrap gap-2">
      {actions.activate && (
        <Button size="sm" disabled={activate.isPending} onClick={() => activate.mutate(driver.id)}>
          Aktifkan
        </Button>
      )}
      <ActionDialog
        triggerLabel={driver.linked ? 'Buat ulang link' : 'Buat link aktivasi'}
        triggerVariant="outline"
        triggerDisabled={busy}
        title="Link aktivasi Telegram"
      >
        {() => <ActivationLinkPanel driver={driver} />}
      </ActionDialog>
      {actions.suspend && (
        <SuspendDriverButton
          name={driver.name}
          disabled={busy}
          pending={suspend.isPending}
          onConfirm={(close) => suspend.mutate(driver.id, { onSuccess: close })}
        />
      )}
    </div>
  );
}
