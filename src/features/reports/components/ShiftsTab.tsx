import { DataTable } from '@/components/shared/DataTable';
import { useShiftsReport } from '../hooks';
import type { RangeTabProps } from './range-tab-props';
import { RangeFields } from './RangeFields';
import { ReportState } from './ReportState';
import { shiftReportColumns } from './shift-report-columns';

export function ShiftsTab({ range, onChange }: RangeTabProps) {
  const report = useShiftsReport(range);

  return (
    <>
      <RangeFields range={range} onChange={onChange} />
      <ReportState query={report}>
        {(data) => (
          <>
            <DataTable
              columns={shiftReportColumns(data.timeZone)}
              data={data.shifts}
              emptyMessage="Tidak ada shift pada periode ini."
            />
            <p className="text-sm text-muted-foreground">
              Lambat: konfirmasi yang makan waktu lebih dari {data.slowConfirmMin} menit.
            </p>
          </>
        )}
      </ReportState>
    </>
  );
}
