import { Button } from '@/components/ui/button';
import type { Driver } from '../api';
import { useActivationLink } from '../hooks';
import { ActivationResult } from './ActivationResult';

/** Link baru dibuat hanya setelah diminta, karena membuatnya melepas tautan lama (FR-DRV-06). */
export function ActivationLinkPanel({ driver }: { driver: Driver }) {
  const link = useActivationLink();
  if (link.data) return <ActivationResult result={link.data} driver={driver} />;

  return (
    <div className="flex flex-col gap-3 text-sm">
      {driver.linked && (
        <p className="font-medium text-destructive">
          Tautan Telegram yang sekarang langsung dilepas. {driver.name} tidak bisa menerima order
          sampai membuka link baru dan diaktifkan lagi.
        </p>
      )}
      {driver.activationExpiresAt && <p>Link yang dibuat sebelumnya tidak berlaku lagi.</p>}
      <p>Driver membuka link atau memindai QR di HP-nya, lalu menekan Start.</p>
      <Button disabled={link.isPending} onClick={() => link.mutate(driver.id)}>
        Buat link
      </Button>
    </div>
  );
}
