import { z } from 'zod';
import { toApiError } from '@/lib/api/errors';

const SECONDS_PER_MINUTE = 60;
const detailsSchema = z.object({ retryAfterSeconds: z.number() });

/** Pesan server tidak menyebut lamanya blokir; angkanya ada di `details`. */
export function LockedNotice({ error }: { error: Error | null }) {
  if (!error) return null;
  const failure = toApiError(error);
  const details = detailsSchema.safeParse(failure.details);
  if (failure.code !== 'DISPATCH_KEY_LOCKED' || !details.success) return null;

  const minutes = Math.ceil(details.data.retryAfterSeconds / SECONDS_PER_MINUTE);
  return <p className="text-sm text-destructive">Coba lagi dalam {minutes} menit.</p>;
}
