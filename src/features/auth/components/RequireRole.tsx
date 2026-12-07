import { Outlet } from 'react-router';
import type { Role } from '../api';
import { useCurrentUser } from '../hooks';

/** Hanya untuk tampilan; hak akses sebenarnya ditegakkan backend (FR-AUTH-03). */
export function RequireRole({ roles }: { roles: readonly Role[] }) {
  const { role } = useCurrentUser();
  if (!roles.includes(role)) {
    return <p className="text-sm text-muted-foreground">Anda tidak punya akses ke halaman ini.</p>;
  }
  return <Outlet />;
}
