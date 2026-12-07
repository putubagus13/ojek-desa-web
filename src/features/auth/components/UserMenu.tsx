import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCurrentUser, useLogout } from '../hooks';

export function UserMenu() {
  const user = useCurrentUser();
  const logout = useLogout();

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm">{user.name}</span>
      <Button variant="ghost" size="sm" disabled={logout.isPending} onClick={() => logout.mutate()}>
        <LogOut aria-hidden />
        Keluar
      </Button>
    </div>
  );
}
