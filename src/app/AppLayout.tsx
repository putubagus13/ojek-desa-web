import { Outlet } from 'react-router';
import { UserMenu } from '@/features/auth/components/UserMenu';
import { useCurrentUser, useHasManualPermission } from '@/features/auth/hooks';
import { DispatchBanner } from '@/features/dispatch/components/DispatchBanner';
import { DispatchKeyButton } from '@/features/elevation/components/DispatchKeyButton';
import { useRealtime } from '@/features/realtime/hooks';
import { ShiftStatusLink } from '@/features/shifts/components/ShiftStatusLink';
import { MobileNav } from './MobileNav';
import { PAGE_ROLES } from './navigation';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  const { role } = useCurrentUser();
  const manual = useHasManualPermission();
  const seesShift = (PAGE_ROLES.shifts as readonly string[]).includes(role);
  // Semua peran dashboard tersambung; server yang menyaring event menurut peran.
  const realtimeLost = useRealtime((PAGE_ROLES.drivers as readonly string[]).includes(role));

  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col bg-muted/40">
        <header className="sticky top-0 z-30 flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 border-b bg-card px-4 py-2 sm:px-6 lg:px-8">
          <MobileNav />
          <span className="font-semibold text-primary lg:hidden">Ojek Desa</span>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-2 sm:gap-3">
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
            {manual && <DispatchKeyButton />}
            <UserMenu />
          </div>
        </header>
        {seesShift && <DispatchBanner />}
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
