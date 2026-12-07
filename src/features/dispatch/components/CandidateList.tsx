import { Skeleton } from '@/components/ui/skeleton';
import { toApiError } from '@/lib/api/errors';
import type { useCandidates } from '../hooks';
import { CandidateOption } from './CandidateOption';

interface CandidateListProps {
  query: ReturnType<typeof useCandidates>;
  selected: string | null;
  onSelect: (driverId: string) => void;
}

/** Kandidat terurut sebagai saran; admin boleh memilih siapa pun di daftar (FR-DSP-04). */
export function CandidateList({ query, selected, onSelect }: CandidateListProps) {
  if (query.isError) {
    return <p className="text-sm text-destructive">{toApiError(query.error).message}</p>;
  }
  if (!query.data) return <Skeleton className="h-24 w-full" />;
  if (query.data.candidates.length === 0) {
    return <p className="text-sm">Tidak ada driver yang siap. Minta driver menekan ON di bot.</p>;
  }

  return (
    <fieldset className="flex max-h-64 flex-col gap-2 overflow-y-auto">
      <legend className="mb-2 text-sm font-medium">Driver (urutan saran)</legend>
      {query.data.candidates.map((candidate) => (
        <CandidateOption
          key={candidate.driverId}
          candidate={candidate}
          checked={candidate.driverId === selected}
          onSelect={onSelect}
        />
      ))}
    </fieldset>
  );
}
