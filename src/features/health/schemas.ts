import { z } from 'zod';

const dependencySchema = z.looseObject({ status: z.string(), bot: z.string().optional() });

/** Bentuk `/health` (bukan envelope). Divalidasi karena datang dari luar aplikasi. */
export const healthSchema = z.object({
  status: z.string(),
  details: z.record(z.string(), dependencySchema),
});

export type Health = z.infer<typeof healthSchema>;
export type Dependency = z.infer<typeof dependencySchema>;
