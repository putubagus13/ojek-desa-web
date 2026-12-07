import { Link } from 'react-router';
import { useCurrentUser } from '@/features/auth/hooks';
import { useCurrentShift } from '../hooks';
import { describeShiftStatus } from '../shift.rules';

/** Penanda status shift di header; menuju halaman shift. */
export function ShiftStatusLink() {
  const user = useCurrentUser();
  const { data } = useCurrentShift();
  if (data === undefined) return null;

  return (
    <Link to="/shifts" className="rounded-full border px-3 py-1 text-xs">
      {describeShiftStatus(data, user)}
    </Link>
  );
}
