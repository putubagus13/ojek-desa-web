import { z } from 'zod';
import { toApiError } from '@/lib/api/errors';
import { labelOf } from '../labels';

const detailsSchema = z.array(z.object({ key: z.string(), message: z.string() }));

/** Rincian `SETTINGS_INCONSISTENT`; pesan umumnya sudah tampil sebagai toast. */
export function SettingsProblems({ error }: { error: unknown }) {
  if (!error) return null;
  const details = detailsSchema.safeParse(toApiError(error).details);
  if (!details.success) return null;

  return (
    <ul role="alert" className="list-disc pl-5 text-sm text-destructive">
      {details.data.map((problem) => (
        <li key={`${problem.key}-${problem.message}`}>
          {labelOf(problem.key)}: {problem.message}
        </li>
      ))}
    </ul>
  );
}
