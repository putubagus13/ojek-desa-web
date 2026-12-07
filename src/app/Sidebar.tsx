import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';
import { MainNav } from './MainNav';
import { useCollapsedMenu } from './use-collapsed-menu';

/** Menu samping untuk layar lebar; di layar sempit diganti `MobileNav`. */
export function Sidebar() {
  const [collapsed, toggle] = useCollapsedMenu();
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 flex-col gap-4 border-r bg-card p-3 lg:flex',
        collapsed ? 'w-16' : 'w-56',
      )}
    >
      <Link to="/" className="flex h-8 items-center px-3 font-semibold text-primary">
        {collapsed ? 'OD' : 'Ojek Desa'}
      </Link>
      <MainNav collapsed={collapsed} />
      <button
        type="button"
        onClick={toggle}
        aria-label={collapsed ? 'Lebarkan menu' : 'Ciutkan menu'}
        className="mt-auto flex h-10 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <Icon aria-hidden className="size-4.5" />
      </button>
    </aside>
  );
}
