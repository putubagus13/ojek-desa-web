import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { useCanWriteOrders } from '../hooks';

export function NewOrderButton() {
  const canWrite = useCanWriteOrders();

  if (canWrite === undefined) return null;
  if (canWrite) {
    return (
      <Button asChild size="sm">
        <Link to="/orders/new">Order baru</Link>
      </Button>
    );
  }
  return (
    <p className="text-sm text-muted-foreground">
      Anda belum bertugas, jadi order tidak bisa dibuat atau diubah.{' '}
      <Link to="/shifts" className="font-medium underline">
        Mulai shift
      </Link>
    </p>
  );
}
