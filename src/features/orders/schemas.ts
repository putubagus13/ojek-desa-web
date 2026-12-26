import { z } from 'zod';
import { orderProblems, toOrderBody } from './order-form.rules';

const text = z.string();

const fields = z.object({
  service: z.enum(['OJEK', 'ANTAR', 'TITIP']),
  phone: text,
  name: text,
  pickupId: text,
  pickupText: text,
  pickupZoneId: text,
  pickupLat: text,
  pickupLng: text,
  dropId: text,
  dropText: text,
  dropLat: text,
  dropLng: text,
  kilometres: text,
  scheduledAt: text,
  note: text,
  estPurchase: text,
});

/** Semua pemeriksaan di satu langkah supaya seluruh isian yang salah ditandai sekaligus. */
export const orderFormSchema = (timeZone: string) =>
  fields.transform((form, context) => {
    const problems = orderProblems(form);
    if (problems.length === 0) return toOrderBody(form, timeZone);
    for (const [field, message] of problems) {
      context.addIssue({ code: 'custom', path: [field], message });
    }
    return z.NEVER;
  });

export const cancelSchema = z.object({ reason: z.string().trim().min(1, 'Alasan wajib diisi') });

export type CancelValues = z.infer<typeof cancelSchema>;
