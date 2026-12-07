import { NavLink } from 'react-router';
import { useCurrentUser } from '@/features/auth/hooks';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './navigation';

export function MainNav() {
  const { role } = useCurrentUser();

  return (
    <nav aria-label="Menu utama" className="flex flex-wrap gap-1">
      {NAV_ITEMS.filter((item) => item.roles.includes(role)).map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            cn('rounded-md px-3 py-1.5 text-sm', isActive ? 'bg-muted font-medium' : '')
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
