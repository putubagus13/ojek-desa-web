import { formatDuration } from '@/lib/format';
import type { Candidate } from '../api';

/** Jarak zona menurut PRD 7.4: 0 sama, 1 tetangga, 2 lainnya. */
const ZONE_LABEL: Record<number, string> = { 0: 'zona jemput', 1: 'zona tetangga', 2: 'zona lain' };

interface CandidateOptionProps {
  candidate: Candidate;
  checked: boolean;
  onSelect: (driverId: string) => void;
}

export function CandidateOption({ candidate, checked, onSelect }: CandidateOptionProps) {
  const zone = candidate.headingToZone
    ? `menuju ${candidate.zone.name}`
    : `${candidate.zone.name} (${ZONE_LABEL[candidate.zoneDistance]})`;

  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-md border p-2 has-checked:border-primary has-checked:bg-primary/5">
      <input
        type="radio"
        name="driver"
        className="mt-1 accent-primary"
        checked={checked}
        onChange={() => onSelect(candidate.driverId)}
      />
      <span className="flex min-w-0 flex-col text-sm">
        <span className="font-medium break-words">
          {candidate.rank}. {candidate.name} · {candidate.plate}
        </span>
        <span className="text-muted-foreground">{zone}</span>
        <span className="text-muted-foreground">
          {candidate.ordersToday} order hari ini · menunggu{' '}
          {formatDuration(candidate.waitingMinutes)}
        </span>
      </span>
    </label>
  );
}
