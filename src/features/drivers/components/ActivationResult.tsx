import { CopyMessageButton } from '@/components/shared/CopyMessageButton';
import { useTimeZone } from '@/features/settings/hooks';
import { formatDateTime } from '@/lib/format';
import type { ActivationLink, Driver } from '../api';

export function ActivationResult({ result, driver }: { result: ActivationLink; driver: Driver }) {
  const timeZone = useTimeZone();

  return (
    <div className="flex flex-col items-center gap-3 text-sm">
      {driver.linked && (
        <p role="status" className="font-medium">
          Driver sudah tertaut. Tutup dialog ini lalu klik Aktifkan.
        </p>
      )}
      <img src={result.qrCode} alt="QR link aktivasi" className="size-52" />
      <p className="break-all text-center">{result.link}</p>
      <CopyMessageButton text={result.link} />
      <p className="text-center text-muted-foreground">
        Sekali pakai
        {timeZone.data && `, berlaku sampai ${formatDateTime(result.expiresAt, timeZone.data)}`}.
        Berikan hanya kepada {driver.name}. Link ini tidak bisa ditampilkan lagi setelah ditutup.
      </p>
    </div>
  );
}
