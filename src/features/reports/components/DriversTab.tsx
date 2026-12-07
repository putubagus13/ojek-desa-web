import { DataTable } from '@/components/shared/DataTable';
import { useDriversReport } from '../hooks';
import { driverReportColumns } from './driver-report-columns';
import type { RangeTabProps } from './range-tab-props';
import { RangeFields } from './RangeFields';
import { ReportState } from './ReportState';

export function DriversTab({ range, onChange }: RangeTabProps) {
  const report = useDriversReport(range);

  return (
    <>
      <RangeFields range={range} onChange={onChange} />
      <ReportState query={report}>
        {(data) => (
          <DataTable
            columns={driverReportColumns}
            data={data.drivers}
            emptyMessage="Tidak ada driver yang beraktivitas pada periode ini."
          />
        )}
      </ReportState>
      <p className="text-sm text-muted-foreground">
        Respons: lama dari order diposting sampai driver menekan AMBIL.
      </p>
    </>
  );
}
