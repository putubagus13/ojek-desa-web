import { Link, Outlet } from 'react-router';
import { UserMenu } from '@/features/auth/components/UserMenu';
import { useCurrentUser } from '@/features/auth/hooks';
import { useRealtime } from '@/features/realtime/hooks';
import { ShiftStatusLink } from '@/features/shifts/components/ShiftStatusLink';
import { MainNav } from './MainNav';
import { PAGE_ROLES } from './navigation';

export function AppLayout() {
  const { role } = useCurrentUser();
  const seesShift = (PAGE_ROLES.shifts as readonly string[]).includes(role);
  // Event order memuat data customer, jadi hanya untuk peran yang melihat Papan Order.
  const realtimeLost = useRealtime((PAGE_ROLES.orders as readonly string[]).includes(role));

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-2">
        <Link to="/" className="font-semibold">
          Ojek Desa
        </Link>
        <MainNav />
        <div className="ml-auto flex items-center gap-3">
          {realtimeLost && (
            <span
              role="status"
              title="Data tetap diperbarui berkala"
              className="rounded-full border border-destructive px-2 py-0.5 text-xs text-destructive"
            >
              Realtime terputus
            </span>
          )}
          {seesShift && <ShiftStatusLink />}
          <UserMenu />
        </div>
      </header>
      <main className="flex-1 p-4">
        <Outlet />
      </main>
    </div>
  );
}
