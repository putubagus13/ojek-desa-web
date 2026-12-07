import { NavLink } from 'react-router';
import { TAB_CLASS, TAB_LIST_CLASS } from '@/components/shared/tab-styles';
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
    <nav aria-label="Tampilan driver" className={TAB_LIST_CLASS}>
      {TABS.map((tab) => (
        <NavLink key={tab.to} to={tab.to} end className={TAB_CLASS}>
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
