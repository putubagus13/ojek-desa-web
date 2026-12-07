import { Link } from 'react-router';
import { useCurrentUser } from '@/features/auth/hooks';

/** Menuju profil, kecuali untuk Koordinator yang tidak boleh membukanya. */
export function DriverName({ id, name }: { id: string; name: string }) {
  const { role } = useCurrentUser();
  if (role === 'COORDINATOR') return <p className="font-medium">{name}</p>;

  return (
    <Link to={`/drivers/${id}`} className="font-medium underline underline-offset-2">
      {name}
    </Link>
  );
}
