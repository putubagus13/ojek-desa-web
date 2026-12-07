import type { Account } from '../api';
import { ROLE_LABELS } from '../schemas';

/** Nama; di HP kolom username, peran, izin, dan status disembunyikan dan dirangkum di sini. */
export function AccountName({ account }: { account: Account }) {
  return (
    <>
      <p>{account.name}</p>
      <p className="text-xs text-muted-foreground sm:hidden">
        @{account.username} · {ROLE_LABELS[account.role]} ·{' '}
        {account.isActive ? 'Aktif' : 'Nonaktif'}
        {account.role === 'ADMIN' && account.canManualDispatch && (
          <>
            <br />
            Boleh dispatch manual
          </>
        )}
      </p>
    </>
  );
}
