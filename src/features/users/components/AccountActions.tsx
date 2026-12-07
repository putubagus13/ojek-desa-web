import { ActionDialog } from '@/components/shared/ActionDialog';
import { useCurrentUser } from '@/features/auth/hooks';
import type { Account } from '../api';
import { EditAccountForm } from './EditAccountForm';
import { ResetPasswordForm } from './ResetPasswordForm';
import { ResetPinForm } from './ResetPinForm';
import { ToggleActiveDialog } from './ToggleActiveDialog';

export function AccountActions({ account }: { account: Account }) {
  const me = useCurrentUser();
  // PIN sendiri diganti lewat tombol Kunci Dispatch di header, dengan password.
  const hasKey =
    account.role === 'OWNER' || (account.role === 'ADMIN' && account.canManualDispatch);

  return (
    // Di HP tombolnya turun baris supaya tabel tidak perlu digeser ke samping.
    <div className="flex flex-wrap gap-2 sm:flex-nowrap">
      <ActionDialog triggerLabel="Ubah" triggerVariant="outline" title={`Ubah ${account.name}`}>
        {(close) => <EditAccountForm account={account} onDone={close} />}
      </ActionDialog>
      <ActionDialog
        triggerLabel="Reset password"
        triggerVariant="outline"
        title={`Reset password ${account.name}`}
        description="Semua sesi akun ini diakhiri. Bila ini akun Anda, Anda perlu masuk lagi."
      >
        {(close) => <ResetPasswordForm accountId={account.id} onDone={close} />}
      </ActionDialog>
      {hasKey && account.id !== me.id && (
        <ActionDialog
          triggerLabel="Reset PIN"
          triggerVariant="outline"
          title={`Reset PIN ${account.name}`}
          description="PIN Kunci Dispatch lama tidak berlaku lagi, dan blokirnya dibuka."
        >
          {(close) => <ResetPinForm accountId={account.id} onDone={close} />}
        </ActionDialog>
      )}
      {account.role !== 'OWNER' && <ToggleActiveDialog account={account} />}
    </div>
  );
}
