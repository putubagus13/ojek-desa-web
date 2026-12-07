import { useFormContext, useWatch } from 'react-hook-form';
import { parseKilometres } from '@/features/master-data/distance.rules';
import type { Quote, QuoteBody } from '@/features/tariff/api';
import { useLiveQuote } from '@/features/tariff/hooks';
import { toApiError } from '@/lib/api/errors';
import { formatDistance, formatRupiah } from '@/lib/format';
import { usesFreePoint, type OrderForm } from '../order-form.rules';

type Route = Pick<OrderForm, 'service' | 'pickupId' | 'dropId' | 'kilometres'>;

function quoteBodyOf({ service, pickupId, dropId, kilometres }: Route): QuoteBody | null {
  if (usesFreePoint({ pickupId, dropId })) {
    const distanceMeters = parseKilometres(kilometres);
    return distanceMeters === null ? null : { service, distanceMeters };
  }
  if (!pickupId || !dropId) return null;
  return { service, pickupLandmarkId: pickupId, dropLandmarkId: dropId };
}

function Fare({ quote, estPurchase }: { quote: Quote; estPurchase: string }) {
  const locked = quote.talangan !== null && Number(estPurchase) > quote.talangan.limit;

  return (
    <div role="status" aria-label="Perkiraan tarif" className="rounded-lg border bg-muted p-3">
      <p className="text-2xl font-semibold">{formatRupiah(quote.fare)}</p>
      <p className="text-sm">{formatDistance(quote.distanceMeters)}</p>
      {quote.isOutOfZone && <p className="text-sm text-destructive">Luar zona</p>}
      {quote.talangan && <p className="text-sm">Fee talangan {formatRupiah(quote.talangan.fee)}</p>}
      {locked && (
        <p className="text-sm font-medium text-destructive">
          Belanja di atas batas talangan: order terkunci sampai transfer diterima.
        </p>
      )}
    </div>
  );
}

export function LiveQuote() {
  const { control } = useFormContext<OrderForm>();
  const [service, pickupId, dropId, kilometres, estPurchase] = useWatch({
    control,
    name: ['service', 'pickupId', 'dropId', 'kilometres', 'estPurchase'],
  });
  const quote = useLiveQuote(quoteBodyOf({ service, pickupId, dropId, kilometres }));

  if (quote.isError) {
    return <p className="text-sm text-destructive">{toApiError(quote.error).message}</p>;
  }
  return quote.data ? <Fare quote={quote.data} estPurchase={estPurchase} /> : null;
}
