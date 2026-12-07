import { ActionDialog } from '@/components/shared/ActionDialog';
import type { Account } from '../api';
import { EditAccountForm } from './EditAccountForm';
import { ResetPasswordForm } from './ResetPasswordForm';
import { ToggleActiveDialog } from './ToggleActiveDialog';

export function AccountActions({ account }: { account: Account }) {
  return (
    // Tanpa wrap: di HP tabel digeser ke samping, bukan barisnya yang meninggi.
    <div className="flex gap-2">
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
      {account.role !== 'OWNER' && <ToggleActiveDialog account={account} />}
    </div>
  );
}
