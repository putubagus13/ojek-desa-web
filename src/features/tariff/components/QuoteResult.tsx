import { formatDistance, formatRupiah } from '@/lib/format';
import type { Quote } from '../api';

export function QuoteResult({ quote }: { quote: Quote }) {
  return (
    <div role="status" aria-label="Hasil simulasi" className="rounded-lg border bg-muted p-3">
      <p className="text-2xl font-semibold">{formatRupiah(quote.fare)}</p>
      <p className="text-sm">
        {formatDistance(quote.distanceMeters)}, ditagih {quote.breakdown.billableKm} km
        {quote.breakdown.source === 'BEYOND_TABLE' && ' (di luar tabel)'}
      </p>
      {quote.isOutOfZone && <p className="text-sm text-destructive">Luar zona</p>}
      {quote.talangan && (
        <p className="text-sm">
          Fee talangan {formatRupiah(quote.talangan.fee)}, batas belanja{' '}
          {formatRupiah(quote.talangan.limit)} (belum termasuk tarif)
        </p>
      )}
    </div>
  );
}
