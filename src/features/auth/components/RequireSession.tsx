import { Navigate, Outlet, useLocation } from 'react-router';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingScreen } from '@/components/shared/LoadingScreen';
import { CurrentUserContext } from '../current-user';
import { useSession } from '../hooks';

/** Penjaga rute: isi di bawahnya hanya dirender untuk pengguna yang sudah masuk. */
export function RequireSession() {
  const status = useSession();
  const location = useLocation();

  if (status.state === 'loading') return <LoadingScreen />;
  if (status.state === 'unreachable') {
    return <ErrorState message={status.message} onRetry={status.retry} />;
  }
  if (status.state === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return (
    <CurrentUserContext value={status.session.user}>
      <Outlet />
    </CurrentUserContext>
  );
}
