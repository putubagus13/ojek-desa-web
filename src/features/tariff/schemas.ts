import { z } from 'zod';
import { parseKilometres } from '@/features/master-data/distance.rules';
import type { QuoteBody } from './api';

export const SERVICES: Record<QuoteBody['service'], string> = {
  OJEK: 'Ojek',
  ANTAR: 'Antar barang',
  TITIP: 'Titip belanja',
  MAKAN: 'Pesan makan',
  SEKOLAH: 'Antar sekolah',
};

/** API menerima pasangan patokan ATAU jarak; jarak manual didahulukan bila diisi. */
export const quoteSchema = z
  .object({
    service: z.enum(['OJEK', 'ANTAR', 'TITIP', 'MAKAN', 'SEKOLAH']),
    pickupLandmarkId: z.string(),
    dropLandmarkId: z.string(),
    kilometres: z.string().trim(),
  })
  .transform(({ service, pickupLandmarkId, dropLandmarkId, kilometres }, context): QuoteBody => {
    const distanceMeters = kilometres ? parseKilometres(kilometres) : null;
    if (distanceMeters !== null) return { service, distanceMeters };
    if (!kilometres && pickupLandmarkId && dropLandmarkId) {
      return { service, pickupLandmarkId, dropLandmarkId };
    }
    context.addIssue({
      code: 'custom',
      path: ['kilometres'],
      message: kilometres
        ? 'Isi jarak dalam km, mis. 4,8'
        : 'Pilih jemput dan tujuan, atau isi jarak',
    });
    return z.NEVER;
  });

export type QuoteInput = z.input<typeof quoteSchema>;
