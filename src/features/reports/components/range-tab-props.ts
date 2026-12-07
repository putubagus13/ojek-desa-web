import type { Range } from '../report.rules';

export interface RangeTabProps {
  range: Range;
  onChange: (range: Range) => void;
}
