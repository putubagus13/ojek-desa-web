import { rangeProblem, type Range } from '../report.rules';
import { DateField } from '@/components/shared/DateField';

export function RangeFields({
  range,
  onChange,
}: {
  range: Range;
  onChange: (range: Range) => void;
}) {
  const problem = rangeProblem(range);

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
        <DateField
          label="Dari"
          value={range.from}
          onChange={(from) => onChange({ ...range, from })}
        />
        <DateField label="Sampai" value={range.to} onChange={(to) => onChange({ ...range, to })} />
      </div>
      {problem && <p className="text-sm text-destructive">{problem}</p>}
    </div>
  );
}
