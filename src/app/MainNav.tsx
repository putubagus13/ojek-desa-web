import { NavLink } from 'react-router';
import { useCurrentUser } from '@/features/auth/hooks';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './navigation';

interface MainNavProps {
  /** Hanya ikon; nama menu tetap terbaca pembaca layar dan muncul saat disorot. */
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function MainNav({ collapsed = false, onNavigate }: MainNavProps) {
  const { role } = useCurrentUser();

  return (
    <nav aria-label="Menu utama" className="flex flex-col gap-1">
      {NAV_ITEMS.filter((item) => item.roles.includes(role)).map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          title={collapsed ? item.label : undefined}
          className={({ isActive }) =>
            cn(
              'flex h-10 items-center gap-3 rounded-lg px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
              collapsed && 'justify-center px-0',
              isActive
                ? 'bg-primary/10 font-medium text-primary'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )
          }
        >
          <item.icon aria-hidden className="size-4.5 shrink-0" />
          <span className={cn(collapsed && 'sr-only')}>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
