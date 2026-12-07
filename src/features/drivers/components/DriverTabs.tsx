import { NavLink } from 'react-router';
import { useCurrentUser } from '@/features/auth/hooks';

const TABS = [
  { to: '/drivers', label: 'Panel' },
  { to: '/drivers/manage', label: 'Semua driver' },
];

/** Koordinator hanya punya panel, jadi tidak butuh tab. */
export function DriverTabs() {
  const { role } = useCurrentUser();
  if (role === 'COORDINATOR') return null;

  return (
    <nav aria-label="Tampilan driver" className="flex gap-4 border-b text-sm">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end
          className="border-b-2 border-transparent pb-2 text-muted-foreground aria-[current=page]:border-primary aria-[current=page]:text-foreground"
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
